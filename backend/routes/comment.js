/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：评论模块路由 —— 评论分页列表 / 发表评论（登录后）
 */
const express = require('express');
const { pool } = require('../config/db');
const { mengxin_ok, mengxin_fail } = require('../utils/resp');
const { mengxin_auth } = require('../middleware/auth');

const router = express.Router();

/**
 * 主要功能：按帖子分页查询评论列表（含评论人昵称头像）
 */
router.get('/list', async (req, res) => {
  try {
    const postId = parseInt(req.query.postId, 10);
    if (!postId) return mengxin_fail(res, '缺少帖子id');
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 10, 1), 50);
    const [countRows] = await pool.query('SELECT COUNT(*) AS c FROM mengxin_comment WHERE post_id = ?', [postId]);
    const [list] = await pool.query(
      `SELECT c.*, u.nickname, u.avatar FROM mengxin_comment c
       JOIN mengxin_user u ON u.id = c.user_id
       WHERE c.post_id = ? ORDER BY c.created_at DESC LIMIT ? OFFSET ?`,
      [postId, pageSize, (page - 1) * pageSize]);
    mengxin_ok(res, { list, total: countRows[0].c, page, pageSize });
  } catch (e) { mengxin_fail(res, '获取评论失败：' + e.message); }
});

/**
 * 主要功能：发表评论（需登录），插入评论并累加帖子评论数
 */
router.post('/add', mengxin_auth, async (req, res) => {
  try {
    const { postId, content } = req.body || {};
    const pid = parseInt(postId, 10);
    if (!pid) return mengxin_fail(res, '缺少帖子id');
    if (!content || !String(content).trim()) return mengxin_fail(res, '评论内容不能为空');
    const [posts] = await pool.query('SELECT id FROM mengxin_post WHERE id = ?', [pid]);
    if (!posts.length) return mengxin_fail(res, '帖子不存在');
    const [result] = await pool.query(
      'INSERT INTO mengxin_comment (post_id, user_id, content) VALUES (?, ?, ?)',
      [pid, req.user.id, String(content).trim().slice(0, 500)]);
    await pool.query('UPDATE mengxin_post SET comments = comments + 1 WHERE id = ?', [pid]);
    const [rows] = await pool.query(
      `SELECT c.*, u.nickname, u.avatar FROM mengxin_comment c
       JOIN mengxin_user u ON u.id = c.user_id WHERE c.id = ?`, [result.insertId]);
    mengxin_ok(res, rows[0], '评论成功');
  } catch (e) { mengxin_fail(res, '评论失败：' + e.message); }
});

module.exports = router;
