/**
 * PM2 ecosystem 配置 — 非 Docker 部署方案（直接装 Next.js 到腾讯云轻量服务器）
 *
 * 启动：
 *   pm2 start deploy/ecosystem.config.js
 *   pm2 save
 *   pm2 startup   # 开机自启
 */

module.exports = {
  apps: [
    {
      name: "mindscape",
      // 用 standalone 产物入口（npm run build 后生成）
      script: ".next/standalone/server.js",
      cwd: __dirname + "/..",

      // CPU 核数自适应（2C 服务器 → 2 进程）
      instances: "max",
      exec_mode: "cluster",

      // 资源 / 健康
      max_memory_restart: "512M",
      autorestart: true,
      max_restarts: 10,
      min_uptime: "30s",

      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1",
        // 其余敏感变量从 .env.production 加载（systemd / 启动脚本 source 之）
      },

      // 日志
      out_file: "./logs/out.log",
      error_file: "./logs/err.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
    },
  ],
};
