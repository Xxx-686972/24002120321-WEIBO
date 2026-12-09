/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：管理后台路由 —— 数据统计仪表盘 + 用户/微博/评论三实体的增删改查（含搜索分页，全部需要管理员鉴权）
 */
const express = require('express');
const crypto = require('crypto');
const { pool } = require('../config/db');
const { mengxin_ok, mengxin_fail } = require('../utils/resp');
const { mengxin_auth, mengxin_admin } = require('../middleware/auth');

const router = express.Router();

// 三实体配置表：表名、可写字段、搜索字段
const mengxinEntities = {
  user: {
    table: 'mengxin_user',
    fields: ['username', 'nickname', 'avatar', 'role'],
    search: ['username', 'nickname'],
    order: 'id ASC'
  },
  post: {
    table: 'mengxin_post',
    fields: ['user_id', 'content', 'category', 'image', 'is_video', 'reposts', 'comments', 'likes'],
    search: ['content'],
    order: 'id DESC'
  },
  comment: {
    table: 'mengxin_comment',
    fields: ['post_id', 'user_id', 'content'],
    search: ['content'],
    order: 'id DESC'
  }
};

// 后台所有路由都需要：登录 + 管理员
router.use(mengxin_auth, mengxin_admin);

/**
 * 主要功能：仪表盘统计（总数、分类分布、近7天发帖趋势，趋势在 JS 侧聚合避免 SQL 模式差异）
 */
router.get('/stats', async (req, res) => {
  try {
    const [uRes, pRes, cRes, lRes] = await Promise.all([
      pool.query('SELECT COUNT(*) AS c FROM mengxin_user'),
      pool.query('SELECT COUNT(*) AS c FROM mengxin_post'),
      pool.query('SELECT COUNT(*) AS c FROM mengxin_comment'),
      pool.query('SELECT COALESCE(SUM(likes),0) AS c FROM mengxin_post')
    ]);
    const [cats] = await pool.query(
      "SELECT category AS name, COUNT(*) AS value FROM mengxin_post GROUP BY category ORDER BY value DESC");
    const [rows] = await pool.query(
      'SELECT created_at FROM mengxin_post WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
    // 近7天按本地日期聚合
    const days = [];
    const map = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      days.push(key.slice(5).replace('-', '/'));
      map[key] = 0;
    }
    rows.forEach(r => {
      const d = new Date(r.created_at);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (key in map) map[key]++;
    });
    mengxin_ok(res, {
      userCount: uRes[0][0].c,
      postCount: pRes[0][0].c,
      commentCount: cRes[0][0].c,
      sumLikes: Number(lRes[0][0].c),
      categoryCounts: cats,
      weekTrend: days.map(day => ({ day, count: map[Object.keys(map)[days.indexOf(day)]] }))
    });
  } catch (e) { mengxin_fail(res, '统计失败：' + e.message); }
});

/**
 * 主要功能：通用实体分页列表（keyword 模糊搜索 + 分页）
 */
router.get('/:entity/list', async (req, res) => {
  try {
    const ent = mengxinEntities[req.params.entity];
    if (!ent) return mengxin_fail(res, '未知实体');
    const keyword = (req.query.keyword || '').trim();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 5, 1), 50);
    const where = [];
    const params = [];
    if (keyword) {
      where.push('(' + ent.search.map(f => `${f} LIKE ?`).join(' OR ') + ')');
      ent.search.forEach(() => params.push('%' + keyword + '%'));
    }
    const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';
    const [countRows] = await pool.query(`SELECT COUNT(*) AS c FROM ${ent.table}` + whereSql, params);
    const [list] = await pool.query(
      `SELECT * FROM ${ent.table}` + whereSql + ` ORDER BY ${ent.order} LIMIT ? OFFSET ?`,
      [...params, pageSize, (page - 1) * pageSize]);
    list.forEach(r => { if (r.password) r.password = '******'; });
    mengxin_ok(res, { list, total: countRows[0].c, page, pageSize });
  } catch (e) { mengxin_fail(res, '查询失败：' + e.message); }
});

/**
 * 主要功能：通用实体新增（用户实体密码默认123456并做 scrypt 加密）
 */
router.post('/:entity/add', async (req, res) => {
  try {
    const ent = mengxinEntities[req.params.entity];
    if (!ent) return mengxin_fail(res, '未知实体');
    const body = req.body || {};
    const cols = [], marks = [], params = [];
    ent.fields.forEach(f => {
      if (body[f] !== undefined && body[f] !== '') { cols.push(f); marks.push('?'); params.push(body[f]); }
    });
    if (!cols.length) return mengxin_fail(res, '无可写入字段');
    if (req.params.entity === 'user') {
      const pwd = body.password && String(body.password).length >= 6 ? String(body.password) : '123456';
      const salt = crypto.randomBytes(16).toString('hex');
      cols.push('password'); marks.push('?');
      params.push(salt + ':' + crypto.scryptSync(pwd, salt, 64).toString('hex'));
    }
    const [result] = await pool.query(
      `INSERT INTO ${ent.table} (${cols.join(',')}) VALUES (${marks.join(',')})`, params);
    mengxin_ok(res, { id: result.insertId }, '新增成功');
  } catch (e) { mengxin_fail(res, '新增失败：' + e.message); }
});

/**
 * 主要功能：通用实体更新（按 id，白名单字段）
 */
router.put('/:entity/update', async (req, res) => {
  try {
    const ent = mengxinEntities[req.params.entity];
    if (!ent) return mengxin_fail(res, '未知实体');
    const body = req.body || {};
    const id = parseInt(body.id, 10);
    if (!id) return mengxin_fail(res, '缺少id');
    const sets = [], params = [];
    ent.fields.forEach(f => {
      if (body[f] !== undefined) { sets.push(`${f} = ?`); params.push(body[f]); }
    });
    if (!sets.length) return mengxin_fail(res, '无可更新字段');
    params.push(id);
    await pool.query(`UPDATE ${ent.table} SET ${sets.join(',')} WHERE id = ?`, params);
    mengxin_ok(res, { id }, '更新成功');
  } catch (e) { mengxin_fail(res, '更新失败：' + e.message); }
});

/**
 * 主要功能：通用实体删除（按 id，管理员不可删除自己账号）
 */
router.delete('/:entity/delete', async (req, res) => {
  try {
    const ent = mengxinEntities[req.params.entity];
    if (!ent) return mengxin_fail(res, '未知实体');
    const id = parseInt(req.query.id, 10);
    if (!id) return mengxin_fail(res, '缺少id');
    if (req.params.entity === 'user' && id === req.user.id) return mengxin_fail(res, '不能删除当前登录账号');
    await pool.query(`DELETE FROM ${ent.table} WHERE id = ?`, [id]);
    mengxin_ok(res, { id }, '删除成功');
  } catch (e) { mengxin_fail(res, '删除失败：' + e.message); }
});

module.exports = router;
