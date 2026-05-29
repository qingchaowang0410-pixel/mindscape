/**
 * 邮件模板：Magic Link 登录邮件
 *
 * 设计原则：
 * - 纯 inline-style HTML（邮箱客户端 CSS 支持非常有限）
 * - 暗色主题但要在大多数邮箱里可读（不强依赖背景色）
 * - 文案与产品口吻一致：「自我觉察工具」而非「占卜」
 */

export interface MagicLinkTemplateInput {
  /** 登录链接 URL */
  url: string;
  /** 收件邮箱 */
  email: string;
  /** 链接过期时间，分钟数 */
  expiresInMinutes: number;
}

export function magicLinkSubject(): string {
  return "你的「心境」登录链接";
}

export function magicLinkHtml({
  url,
  expiresInMinutes,
}: MagicLinkTemplateInput): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>心境登录</title>
</head>
<body style="margin:0;padding:0;background:#0B0D17;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0B0D17;">
    <tr>
      <td align="center" style="padding:48px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:480px;background:#11141F;border:1px solid rgba(232,226,213,0.08);border-radius:16px;">
          <tr>
            <td style="padding:40px 32px;">
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#E8C885;">Mindscape · 心境</p>
              <h1 style="margin:0 0 24px;font-size:24px;font-weight:500;color:#E8E2D5;font-family:'Cormorant Garamond','Noto Serif SC',serif;">登录你的心境</h1>
              <p style="margin:0 0 32px;font-size:15px;line-height:1.7;color:#A8A399;">
                点下方按钮，你会回到「心境」并自动登录。<br>
                如果不是你本人请求，忽略这封邮件即可。
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <a href="${escapeHtml(url)}"
                       style="display:inline-block;padding:14px 32px;background:#E8C885;color:#0B0D17;font-size:15px;font-weight:500;text-decoration:none;border-radius:8px;">
                      ✦ 登录心境
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:32px 0 0;font-size:13px;line-height:1.7;color:#6E6A62;">
                此链接 <strong style="color:#A8A399;">${expiresInMinutes} 分钟</strong>内有效，只能使用一次。
              </p>
              <p style="margin:8px 0 0;font-size:13px;line-height:1.7;color:#6E6A62;">
                如果按钮无法点击，把下面这段网址复制到浏览器地址栏：
              </p>
              <p style="margin:8px 0 0;font-size:12px;line-height:1.6;color:#6E6A62;word-break:break-all;font-family:'SF Mono',Consolas,monospace;">
                ${escapeHtml(url)}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;border-top:1px solid rgba(232,226,213,0.08);">
              <p style="margin:0;font-size:12px;line-height:1.6;color:#6E6A62;font-style:italic;">
                「牌显示的是当下能量，你的选择随时可以改变走向。」<br>
                心境 · 心理映照工具 · 不构成任何决策建议
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function magicLinkText({
  url,
  expiresInMinutes,
}: MagicLinkTemplateInput): string {
  return [
    "心境 · 登录链接",
    "",
    "点下面这个链接，回到「心境」并自动登录：",
    "",
    url,
    "",
    `链接 ${expiresInMinutes} 分钟内有效，只能用一次。`,
    "如果不是你本人请求，忽略这封邮件即可。",
    "",
    "—",
    "心境 · 心理映照工具",
    "「牌显示的是当下能量，你的选择随时可以改变走向。」",
  ].join("\n");
}

/** 极简 HTML 转义（防 url 里出现 " 或 < 之类） */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
