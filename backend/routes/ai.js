/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：LLM 模块路由 —— 调用硅基流动大模型为微博生成摘要（密钥仅存于后端 .env）
 */
const express = require('express');
const { pool } = require('../config/db');
const { mengxin_ok, mengxin_fail } = require('../utils/resp');
const { mengxin_auth } = require('../middleware/auth');

const router = express.Router();

/**
 * 主要功能：AI 微博摘要（需登录），读取帖子正文后请求大模型返回 60 字内摘要
 */
router.post('/summary', mengxin_auth, async (req, res) => {
  try {
    const postId = parseInt((req.body || {}).postId, 10);
    if (!postId) return mengxin_fail(res, '缺少帖子id');
    const [rows] = await pool.query('SELECT content, category FROM mengxin_post WHERE id = ?', [postId]);
    if (!rows.length) return mengxin_fail(res, '帖子不存在');
    const post = rows[0];
    const apiKey = process.env.SILICONFLOW_API_KEY;
    const apiUrl = process.env.SILICONFLOW_API_URL;
    const model = process.env.SILICONFLOW_MODEL;
    const resp = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: '你是微博内容摘要助手，请用不超过60字的中文概括微博要点，语气客观简洁，直接输出摘要正文。' },
          { role: 'user', content: `【${post.category}】${post.content}` }
        ],
        max_tokens: 150,
        temperature: 0.5
      })
    });
    if (!resp.ok) return mengxin_fail(res, '大模型接口返回异常：' + resp.status);
    const json = await resp.json();
    const summary = json.choices && json.choices[0] && json.choices[0].message
      ? json.choices[0].message.content.trim() : '';
    if (!summary) return mengxin_fail(res, '大模型未返回摘要内容');
    mengxin_ok(res, { summary }, '摘要生成成功');
  } catch (e) { mengxin_fail(res, '摘要生成失败：' + e.message); }
});

module.exports = router;
