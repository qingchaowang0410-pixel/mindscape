# 免费上线（B 路径）·  Vercel + Neon + Resend

> **目标**：把心境跑到公网上、对任何人开放，月成本 ¥0。
>
> **前提**：不强依赖国内访问速度（海外节点 = 部分省份/运营商访问较慢）。

---

## 总览

| 服务 | 用途 | 免费额度 | 月成本 |
|---|---|---|---|
| [Vercel Hobby](https://vercel.com/) | 应用部署 | 100GB 带宽、6000 build min | ¥0 |
| [Neon](https://neon.tech/) | PostgreSQL | 0.5GB 存储、191 compute h | ¥0 |
| [Resend](https://resend.com/) | 邮件发送 | 3000 封/月 | ¥0 |
| [DeepSeek](https://platform.deepseek.com/) | AI 解读 | 按量 | ~¥0（1000 用户/月 ≈ ¥1） |
| 域名 | 可选 | 用 `*.vercel.app` 子域名免费 | ¥0 / ¥55/年 |
| **合计** | | | **¥0** |

---

## 一次性账号准备（30 分钟）

### 1. Vercel 账号（5 分钟）
1. [vercel.com/signup](https://vercel.com/signup) — 用 GitHub 登录最方便
2. 不需要付费，Hobby 计划永久免费

### 2. Neon 账号 + 创建数据库（5 分钟）
1. [console.neon.tech/signup](https://console.neon.tech/signup) — GitHub 登录
2. **Create Project**：
   - Project name: `mindscape`
   - PostgreSQL version: 16
   - Region: **Singapore** (亚太最近)
3. 创建完成后，控制台首页有 **Connection Details**：
   - 选 **Pooled connection** 这一项（⚠️ 不是 Direct）
   - 完整 URL 形如 `postgresql://USER:PWD@ep-xxx-pooler.ap-southeast-1.aws.neon.tech/mindscape?sslmode=require`
   - 这就是你的 `DATABASE_URL`，复制留着备用

### 3. Resend 账号 + 拿 API Key（10 分钟）
1. [resend.com/signup](https://resend.com/signup) — 邮箱注册或 GitHub
2. **没有自有域名**的话（暂时）：
   - 跳过域名验证
   - `from` 地址固定用 `onboarding@resend.dev`
   - ⚠️ 限制：只能发到你自己注册时用的邮箱，无法给真实用户发邮件
   - 适合：自己一个人测试
3. **有自有域名**：
   - 控制台 → **Domains** → **Add Domain** → 填你的域名
   - 按指引到域名解析处加 3 条 DNS 记录（TXT 一条 + DKIM 两条 + DMARC 一条）
   - 等 DNS 生效，状态变绿
   - 然后 `from` 可以用 `心境 <login@your-domain.com>` 这种格式
4. 控制台 → **API Keys** → **Create API Key** → 复制 `re_xxxxxx`

### 4. DeepSeek key rotate（5 分钟）
1. [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys)
2. 删掉之前泄露过的 `sk-05bd0a8f...`
3. 新建一把，复制 `sk-xxxxxx`

### 5. 生成 AUTH_SECRET（10 秒）
```bash
openssl rand -base64 32
```
复制输出。

---

## 部署到 Vercel（10 分钟）

### 1. 切 schema 到 PostgreSQL（本地一次性）

```bash
cd /Users/wangqingchao/harness实践

# 1. 切 provider
node scripts/switch-db.mjs postgresql

# 2. 清掉 SQLite 时代的 migration
rm -rf prisma/migrations

# 3. 用 Neon 的 DATABASE_URL 生成新 PG migration
DATABASE_URL="postgresql://你的neon连接串" npx prisma migrate dev --name init

# 4. 提交并推到 GitHub
git add prisma/
git commit -m "feat: 切换 schema 到 postgresql + 生成 Neon migration"
git push
```

### 2. Vercel 导入项目（5 分钟）

1. [vercel.com/new](https://vercel.com/new)
2. **Import Git Repository** → 选你的心境仓库
3. 进入项目配置页：
   - **Framework**: Next.js（自动识别）
   - **Build Command**: 用 vercel.json 里的，不用改
   - **Install Command**: 同上
4. **Environment Variables** → 添加：

| Name | Value | 备注 |
|---|---|---|
| `DATABASE_URL` | Neon Pooled URL | 之前留好的 |
| `DEEPSEEK_API_KEY` | `sk-...` | rotate 后的新 key |
| `DEEPSEEK_API_BASE` | `https://api.deepseek.com` | |
| `DEEPSEEK_MODEL` | `deepseek-chat` | |
| `AUTH_SECRET` | `openssl rand -base64 32` 输出 | 新生成 |
| `AUTH_URL` | `https://mindscape.vercel.app` | Vercel 给你的域名（部署完才知道，先填占位，部署完再回来改） |
| `RESEND_API_KEY` | `re_...` | Resend 控制台 |
| `AUTH_EMAIL_FROM` | `onboarding@resend.dev`（无自有域名时）或 `心境 <login@your-domain.com>` | |
| `NEXT_PUBLIC_SITE_URL` | 同 AUTH_URL | |
| `NEXT_TELEMETRY_DISABLED` | `1` | |

5. **Deploy** → 等 2-3 分钟

### 3. 拿到 Vercel 域名 → 回填 AUTH_URL

第一次部署成功后，Vercel 会分配 `mindscape-xxx.vercel.app` 域名：

1. **Settings → Domains** → 你可以加 alias 让主域名变成 `mindscape.vercel.app`（如果没人占用）
2. **Settings → Environment Variables** → 把 `AUTH_URL` 和 `NEXT_PUBLIC_SITE_URL` 改成真实域名
3. **Deployments** → 最新的部署 → ⋯ → **Redeploy**（让新 env 生效）

### 4. 测试登录流

1. 浏览器开 `https://mindscape.vercel.app/login`
2. 填邮箱 → 发送
3. 收件箱（含垃圾邮件夹）找邮件 → 点 ✦ 登录心境 → 自动跳 `/history`
4. 走一遍抽牌：`/spreads` → 选三牌阵 → 输问题 → AI 解读
5. 回 `/history` 看记录

---

## 自动部署

Vercel 已经自动绑定你的 GitHub 仓库。**push 到 main 自动部署、PR 自动生成 preview 链接**。
不需要 GitHub Actions deploy.yml（那是 A 路径用的）。

CI（lint / typecheck / test / build）继续走 `.github/workflows/ci.yml`。

---

## 上线后 checklist

- [ ] DeepSeek 旧 key 已吊销 ✓
- [ ] Resend `from` 地址能发到真实用户（如还是 `onboarding@resend.dev` 只能发到自己邮箱，需要验证域名才能对外）
- [ ] Vercel 项目 Settings 把 **Production Branch** 设到 `main`
- [ ] 监控 Vercel **Analytics**（免费层自带）看流量
- [ ] Neon 控制台看 DB 用量（接近上限会自动 scale，但免费层有月度上限）
- [ ] 准备好域名（可选，¥55/年），上线 1 周后用户反馈喜欢再买

---

## 何时该升级？

| 触发条件 | 怎么办 |
|---|---|
| 月活 > 5000 | Vercel Pro $20/月（开启 ISR、更多带宽） |
| 用户量 > 1 万 | Neon Launch $19/月（DB 不卡）|
| 想要国内访问稳定 | 备案 + 迁腾讯云（[`docs/DEPLOYMENT.md`](DEPLOYMENT.md) A 路径） |
| Resend 3000/月超了 | Resend Pro $20/月 = 50K/月 |

---

## 国内访问问题怎么办？

Vercel 在中国大陆访问**确实不稳定**，部分用户可能会遇到：
- 首屏 3-5s 才出来
- 偶尔连接超时
- iOS Safari 比 Chrome 表现略好

**应对方案**（按代价排序）：
1. **就这样**：种子用户主要在一线城市 + WiFi，可接受
2. **加 Cloudflare**：把域名 DNS 托管到 Cloudflare、回源到 Vercel，部分省份能改善
3. **切到 Cloudflare Pages**：替换 Vercel 为 Cloudflare Pages，国内体验略好（[文档](https://developers.cloudflare.com/pages/framework-guides/nextjs/)）
4. **回到 A 路径**：备案 + 腾讯云（见 [`docs/DEPLOYMENT.md`](DEPLOYMENT.md)），月成本回到 ¥175

数据迁移：Neon → 腾讯云 PG 只需 `pg_dump` + `pg_restore`，不会丢任何用户数据。
