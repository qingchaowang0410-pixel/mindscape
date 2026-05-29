# 部署上线 Step-by-Step（A 路径 · 付费 + 备案 + 国内访问稳）

> ⚠️ **如果你要走免费 / 海外节点路径**，看 [`FREE-TIER.md`](FREE-TIER.md)
>
> 本文档是 **A 路径**：备案 + 腾讯云 + 手机号短信。
> 当前代码用的是 B 路径（邮箱 magic link），走 A 路径需要先 `git revert` 回 Task #7 的 commit `bb643c2`。
>
> 假设你已经备案完成、买好腾讯云轻量服务器 + PG + 短信签名/模板。
>
> 部署有两种路径，**任选一个**：
> - **A1. PM2 直部署**（轻量、入门、调试快）← 推荐 MVP 阶段
> - **A2. Docker compose**（隔离干净、迁移容易）

---

## A. PM2 直部署路径（推荐）

### 0. 服务器初始化（一次性，~30 分钟）

SSH 进服务器后执行：

```bash
# 1. 系统更新 + 必要工具
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git build-essential nginx certbot python3-certbot-nginx

# 2. 装 Node 20 + pnpm（用 nvm 防系统依赖冲突）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
nvm alias default 20
node --version  # 应该是 v20.x.x

# 3. 装 PM2
npm install -g pm2

# 4. 防火墙：腾讯云轻量自带防火墙（控制台），还要装 ufw 多一层
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# 5. 拉代码（用 deploy key 或 https）
sudo mkdir -p /opt/mindscape
sudo chown $USER:$USER /opt/mindscape
cd /opt/mindscape
git clone https://github.com/你的账号/mindscape.git .

# 6. 装依赖
export PRISMA_ENGINES_MIRROR=https://registry.npmmirror.com/-/binary/prisma
npm ci --no-audit
```

### 1. 切到 PostgreSQL schema（一次性）

本地操作（开发机）：

```bash
# 1. 切换 schema provider
node scripts/switch-db.mjs postgresql

# 2. 清掉 SQLite 时代的 migrations（PG SQL 语法不同）
rm -rf prisma/migrations

# 3. 临时设 DATABASE_URL 指向腾讯云 PG，生成新 migration
DATABASE_URL="postgresql://用户:密码@PG地址:5432/mindscape" \
  npx prisma migrate dev --name init

# 4. 提交并推到 GitHub
git add prisma/ schema.prisma
git commit -m "feat: 切换 schema provider 到 postgresql + 新建 PG migration"
git push
```

### 2. 服务器侧 .env.production 配置（一次性）

```bash
cd /opt/mindscape
cp .env.production.example .env.production
nano .env.production   # 填入所有真实凭据
```

填写时核对：
- `DATABASE_URL` 指向腾讯云 PG（内网地址，含 `sslmode=require`）
- `AUTH_SECRET` 用 `openssl rand -base64 32` 重新生成
- `DEEPSEEK_API_KEY` 用 **rotate 后的新 key**
- `TENCENT_*` 5 个变量填齐
- `AUTH_URL` / `NEXT_PUBLIC_SITE_URL` 用 `https://你的域名.com`

### 3. 数据库迁移 + 构建（每次发版）

```bash
cd /opt/mindscape

# 拉最新代码
git pull

# 装依赖（增量）
npm ci --no-audit --omit=dev

# 应用迁移（不会重建表，会智能 diff）
set -a; source .env.production; set +a
npx prisma migrate deploy
npx prisma generate

# 构建
npm run build
```

### 4. 启动 PM2（一次性 + 每次发版）

```bash
# 一次性：注册到 PM2
pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup  # 跟着提示在 sudo 下执行返回的命令（开机自启）

# 每次发版：重启
pm2 reload mindscape --update-env

# 看日志
pm2 logs mindscape

# 状态
pm2 status
```

### 5. Nginx 反代 + HTTPS（一次性）

```bash
# 1. 把 deploy/nginx.conf 复制到 Nginx 配置目录，替换占位符
sudo cp deploy/nginx.conf /etc/nginx/sites-available/mindscape
sudo sed -i 's/{{DOMAIN}}/你的域名.com/g' /etc/nginx/sites-available/mindscape
sudo sed -i 's/{{UPSTREAM}}/127.0.0.1:3000/g' /etc/nginx/sites-available/mindscape

# 2. 启用
sudo ln -s /etc/nginx/sites-available/mindscape /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# 3. 测试配置
sudo nginx -t

# 4. 申请 HTTPS 证书（Let's Encrypt，零成本，90 天自动续）
sudo certbot --nginx -d 你的域名.com -d www.你的域名.com

# 5. 重启 Nginx
sudo systemctl reload nginx
```

### 6. 验证上线

```bash
# 公网访问
curl -fI https://你的域名.com
curl https://你的域名.com/api/health

# 浏览器走完一遍：登录 → 抽牌 → 解读 → 历史
```

### 7. 设置自动部署（可选）

启用 `.github/workflows/deploy.yml`：

```yaml
on:
  push:
    branches: [main]
```

然后到 GitHub Settings → Secrets → 添加：
- `SSH_HOST` — 服务器公网 IP
- `SSH_USER` — ssh 用户名
- `SSH_PRIVATE_KEY` — 部署密钥私钥（先 `ssh-keygen -t ed25519` 生成一对，公钥扔到服务器 `~/.ssh/authorized_keys`，私钥粘到 GitHub）
- `SSH_PORT` — 22
- `DEPLOY_PATH` — `/opt/mindscape`

之后 push 到 main → 自动重启服务。

---

## B. Docker compose 路径

适合：想隔离环境干净、未来要迁移到 K8s 的。

### 0. 服务器装 Docker

```bash
curl -fsSL https://get.docker.com | sudo bash
sudo usermod -aG docker $USER  # 退出重连让 group 生效
```

### 1. 配置 .env

```bash
cp .env.production.example .env  # docker-compose 用 .env 自动加载
nano .env  # 填凭据；DATABASE_URL 不填，由 docker-compose.yml 自动拼
```

`docker-compose.yml` 期望以下变量在 .env 里：
- `POSTGRES_PASSWORD` — 自己设强密码
- `DEEPSEEK_API_KEY` / `AUTH_SECRET` / `AUTH_URL` / `NEXT_PUBLIC_SITE_URL`
- `TENCENT_*` 5 个

### 2. 准备 SSL 证书

```bash
# 用 certbot 申请，放到 ./deploy/ssl/
sudo certbot certonly --standalone -d 你的域名.com
sudo cp /etc/letsencrypt/live/你的域名.com/fullchain.pem ./deploy/ssl/
sudo cp /etc/letsencrypt/live/你的域名.com/privkey.pem ./deploy/ssl/
sudo chown $USER:$USER ./deploy/ssl/*
```

### 3. 改 Nginx 占位符

```bash
sed -i 's/{{DOMAIN}}/你的域名.com/g' deploy/nginx.conf
sed -i 's/{{UPSTREAM}}/app:3000/g' deploy/nginx.conf
```

### 4. 启动

```bash
docker compose up -d --build
docker compose logs -f app  # 看启动日志
```

### 5. 验证

```bash
curl -fI https://你的域名.com
docker compose ps  # 三个服务都应 healthy
```

每次发版：

```bash
git pull
docker compose up -d --build
```

---

## 上线后 checklist

- [ ] 网站底部加 ICP 备案号链接（编辑 `src/components/layout/Footer.tsx`）
- [ ] DeepSeek key 已 rotate（旧的吊销）
- [ ] `.env.production` 文件权限收紧：`chmod 600 .env.production`
- [ ] PM2 / Docker 配开机自启
- [ ] 备份策略：腾讯云 PG 自动备份 + 每周 `pg_dump` 拷贝到 COS
- [ ] 监控：至少装 Sentry / 用腾讯云告警监控 `/api/health` 5xx 率
- [ ] 自伤热线在解读 UI 里能正确显示（已在 SKILL.md 里，但要 e2e 测一次）
- [ ] Lighthouse 跑分：性能 ≥ 90、可访问性 ≥ 95
- [ ] 公测前先邀请 5-10 个种子用户走一轮，收集 bug
