/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：后端服务入口 —— Express 启动（端口8321），托管前端静态资源并挂载全部 API 路由
 */
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const { mengxin_initSchema } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 8321;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// 托管三级项目根目录（前端页面与本地资源）
app.use(express.static(path.join(__dirname, '..')));

// API 路由
app.use('/api/user', require('./routes/user'));
app.use('/api/post', require('./routes/post'));
app.use('/api/comment', require('./routes/comment'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/kefu', require('./routes/kefu'));

// API 404 兜底（仍保持统一响应格式）
app.use('/api', (req, res) => res.json({ code: 404, message: '接口不存在', data: null }));

// 统一错误处理
app.use((err, req, res, next) => {
  console.error('[server error]', err.message);
  res.json({ code: 500, message: '服务器内部错误：' + err.message, data: null });
});

/**
 * 主要功能：启动前先确保数据库结构存在，再监听 8321 端口
 */
(async () => {
  try {
    await mengxin_initSchema();
    console.log('[db] 数据库结构已就绪（mengxin_weibo）');
  } catch (e) {
    console.error('[db] 初始化失败：', e.message);
  }
  app.listen(PORT, () => {
    console.log(`[server] 微博复刻后端已启动: http://localhost:${PORT}`);
    console.log(`[server] 前端首页: http://localhost:${PORT}/index.html  后台: http://localhost:${PORT}/admin.html`);
  });
})();
