/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：微博帖子模块路由 —— 列表(分类/关键词/分页/关注) / 详情 / 点赞 / 视频流
 */
const express = require('express');
const { pool } = require('../config/db');
const { mengxin_ok, mengxin_fail } = require('../utils/resp');
const { mengxin_auth, mengxin_authOptional } = require('../middleware/auth');

const router = express.Router();

/**
 * 主要功能：帖子列表查询（支持分类筛选、关键词搜索、分页、scope=mine/follow），返回 {list,total,page,pageSize}
 */
router.get('/list', mengxin_authOptional, async (req, res) => {
  try {
    const category = (req.query.category || '').trim();
    const keyword = (req.query.keyword || '').trim();
    const scope = (req.query.scope || '').trim();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 10, 1), 50);
    const where = [];
    const params = [];
    if (category && category !== '全部') { where.push('p.category = ?'); params.push(category); }
    if (keyword) { where.push('p.content LIKE ?'); params.push('%' + keyword + '%'); }
    if (scope === 'mine') {
      if (!req.user) return mengxin_fail(res, '请先登录', 401);
      where.push('p.user_id = ?'); params.push(req.user.id);
    }
    if (scope === 'follow') {
      if (!req.user) return mengxin_fail(res, '请先登录', 401);
      where.push('p.user_id IN (SELECT follow_id FROM mengxin_follow WHERE user_id = ?)');
      params.push(req.user.id);
    }
    const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';
    const [countRows] = await pool.query('SELECT COUNT(*) AS c FROM mengxin_post p' + whereSql, params);
    const [list] = await pool.query(
      `SELECT p.*, u.nickname, u.avatar FROM mengxin_post p
       JOIN mengxin_user u ON u.id = p.user_id` + whereSql +
      ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?',
      [...params, pageSize, (page - 1) * pageSize]
    );
    mengxin_ok(res, { list, total: countRows[0].c, page, pageSize });
  } catch (e) { mengxin_fail(res, '获取列表失败：' + e.message); }
});

/**
 * 主要功能：帖子详情（按 id 查询单条，含作者信息）
 */
router.get('/detail', async (req, res) => {
  try {
    const id = parseInt(req.query.id, 10);
    if (!id) return mengxin_fail(res, '缺少帖子id');
    const [rows] = await pool.query(
      `SELECT p.*, u.nickname, u.avatar FROM mengxin_post p
       JOIN mengxin_user u ON u.id = p.user_id WHERE p.id = ?`, [id]);
    if (!rows.length) return mengxin_fail(res, '帖子不存在');
    mengxin_ok(res, rows[0]);
  } catch (e) { mengxin_fail(res, '获取详情失败：' + e.message); }
});

/**
 * 主要功能：点赞（登录后每次调用点赞数 +1，返回最新点赞数）
 */
router.post('/like', mengxin_auth, async (req, res) => {
  try {
    const postId = parseInt((req.body || {}).postId, 10);
    if (!postId) return mengxin_fail(res, '缺少帖子id');
    const [rows] = await pool.query('SELECT id FROM mengxin_post WHERE id = ?', [postId]);
    if (!rows.length) return mengxin_fail(res, '帖子不存在');
    await pool.query('UPDATE mengxin_post SET likes = likes + 1 WHERE id = ?', [postId]);
    const [[row]] = await pool.query('SELECT likes FROM mengxin_post WHERE id = ?', [postId]);
    mengxin_ok(res, { likes: row.likes }, '点赞成功');
  } catch (e) { mengxin_fail(res, '点赞失败：' + e.message); }
});

/**
 * 主要功能：视频流（is_video=1 的帖子，按时间倒序，最多10条）
 */
router.get('/video', async (req, res) => {
  try {
    const [list] = await pool.query(
      `SELECT p.*, u.nickname, u.avatar FROM mengxin_post p
       JOIN mengxin_user u ON u.id = p.user_id
       WHERE p.is_video = 1 ORDER BY p.created_at DESC LIMIT 10`);
    mengxin_ok(res, { list });
  } catch (e) { mengxin_fail(res, '获取视频流失败：' + e.message); }
});

/**
 * 主要功能：热搜榜（按点赞数倒序取前10条，供发现页热搜模块使用）
 */
router.get('/hot', async (req, res) => {
  try {
    const [list] = await pool.query(
      `SELECT p.id, p.content, p.likes, p.category, u.nickname FROM mengxin_post p
       JOIN mengxin_user u ON u.id = p.user_id
       ORDER BY p.likes DESC LIMIT 10`);
    mengxin_ok(res, { list });
  } catch (e) { mengxin_fail(res, '获取热搜失败：' + e.message); }
});

module.exports = router;
