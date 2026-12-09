/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：登录态与权限校验中间件（token 保存在 mengxin_user 表中）
 */
const { pool } = require('../config/db');
const { mengxin_fail } = require('../utils/resp');

/**
 * 主要功能：从请求头 Authorization(Bearer) 或查询参数中取出 token
 */
function mengxin_getToken(req) {
  const auth = req.headers['authorization'] || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7);
  return req.query.token || '';
}

/**
 * 主要功能：强制登录校验，未登录返回 401
 */
async function mengxin_auth(req, res, next) {
  const token = mengxin_getToken(req);
  if (!token) return mengxin_fail(res, '请先登录', 401);
  const [rows] = await pool.query('SELECT * FROM mengxin_user WHERE token = ?', [token]);
  if (!rows.length) return mengxin_fail(res, '登录已失效，请重新登录', 401);
  req.user = rows[0];
  next();
}

/**
 * 主要功能：可选登录校验，已登录则挂载 req.user，未登录放行
 */
async function mengxin_authOptional(req, res, next) {
  const token = mengxin_getToken(req);
  if (token) {
    const [rows] = await pool.query('SELECT * FROM mengxin_user WHERE token = ?', [token]);
    if (rows.length) req.user = rows[0];
  }
  next();
}

/**
 * 主要功能：管理员权限校验，需在 mengxin_auth 之后使用
 */
function mengxin_admin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return mengxin_fail(res, '需要管理员权限', 403);
  next();
}

module.exports = { mengxin_auth, mengxin_authOptional, mengxin_admin, mengxin_getToken };
