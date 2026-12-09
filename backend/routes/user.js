/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：用户模块路由 —— 注册 / 登录 / 个人信息 / 退出（scrypt 加盐散列存储密码）
 */
const express = require('express');
const crypto = require('crypto');
const { pool } = require('../config/db');
const { mengxin_ok, mengxin_fail } = require('../utils/resp');
const { mengxin_auth } = require('../middleware/auth');

const router = express.Router();

/**
 * 主要功能：scrypt 加盐散列密码，返回 salt:hash 存储格式
 */
function mengxin_hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + hash;
}

/**
 * 主要功能：校验 scrypt 散列密码是否匹配
 */
function mengxin_verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const calc = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(calc, 'hex'), Buffer.from(hash, 'hex'));
}

/**
 * 主要功能：生成随机登录令牌并写入用户表
 */
async function mengxin_issueToken(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  await pool.query('UPDATE mengxin_user SET token = ? WHERE id = ?', [token, userId]);
  return token;
}

/**
 * 主要功能：用户注册（校验用户名格式与重复，注册成功直接签发 token）
 */
router.post('/register', async (req, res) => {
  try {
    const { username, password, nickname } = req.body || {};
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username || '')) return mengxin_fail(res, '用户名需为3-20位字母数字下划线');
    if (!password || String(password).length < 6) return mengxin_fail(res, '密码至少6位');
    if (!nickname || String(nickname).trim().length < 1) return mengxin_fail(res, '请填写昵称');
    const [exists] = await pool.query('SELECT id FROM mengxin_user WHERE username = ?', [username]);
    if (exists.length) return mengxin_fail(res, '用户名已被注册');
    const [result] = await pool.query(
      'INSERT INTO mengxin_user (username, password, nickname) VALUES (?, ?, ?)',
      [username, mengxin_hashPassword(password), String(nickname).trim()]
    );
    const token = await mengxin_issueToken(result.insertId);
    const [rows] = await pool.query('SELECT id, username, nickname, avatar, role FROM mengxin_user WHERE id = ?', [result.insertId]);
    mengxin_ok(res, { token, user: rows[0] }, '注册成功');
  } catch (e) { mengxin_fail(res, '注册失败：' + e.message); }
});

/**
 * 主要功能：用户登录（scrypt 校验密码，签发并保存 token）
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return mengxin_fail(res, '请输入用户名和密码');
    const [rows] = await pool.query('SELECT * FROM mengxin_user WHERE username = ?', [username]);
    if (!rows.length || !mengxin_verifyPassword(password, rows[0].password)) {
      return mengxin_fail(res, '用户名或密码错误');
    }
    const token = await mengxin_issueToken(rows[0].id);
    const { id, nickname, avatar, role } = rows[0];
    mengxin_ok(res, { token, user: { id, username, nickname, avatar, role } }, '登录成功');
  } catch (e) { mengxin_fail(res, '登录失败：' + e.message); }
});

/**
 * 主要功能：获取当前登录用户信息与统计（微博数/关注数/粉丝数）
 */
router.get('/me', mengxin_auth, async (req, res) => {
  try {
    const uid = req.user.id;
    const [postRes, followRes, fansRes] = await Promise.all([
      pool.query('SELECT COUNT(*) AS c FROM mengxin_post WHERE user_id = ?', [uid]),
      pool.query('SELECT COUNT(*) AS c FROM mengxin_follow WHERE user_id = ?', [uid]),
      pool.query('SELECT COUNT(*) AS c FROM mengxin_follow WHERE follow_id = ?', [uid])
    ]);
    const { id, username, nickname, avatar, role } = req.user;
    mengxin_ok(res, {
      user: { id, username, nickname, avatar, role },
      stats: {
        postCount: postRes[0][0].c,
        followCount: followRes[0][0].c,
        fansCount: fansRes[0][0].c
      }
    });
  } catch (e) { mengxin_fail(res, '获取用户信息失败：' + e.message); }
});

/**
 * 主要功能：退出登录（清除服务端 token）
 */
router.post('/logout', mengxin_auth, async (req, res) => {
  try {
    await pool.query('UPDATE mengxin_user SET token = NULL WHERE id = ?', [req.user.id]);
    mengxin_ok(res, null, '已退出登录');
  } catch (e) { mengxin_fail(res, '退出失败：' + e.message); }
});

/**
 * 主要功能：消息页互动摘要（评论我的/收到的赞/@我的 统计，需登录）
 */
router.get('/message', mengxin_auth, async (req, res) => {
  try {
    const uid = req.user.id;
    const [cRes, lRes] = await Promise.all([
      pool.query(
        'SELECT COUNT(*) AS c FROM mengxin_comment c JOIN mengxin_post p ON p.id = c.post_id WHERE p.user_id = ? AND c.user_id <> ?',
        [uid, uid]),
      pool.query('SELECT COALESCE(SUM(likes),0) AS c FROM mengxin_post WHERE user_id = ?', [uid])
    ]);
    mengxin_ok(res, { commentCount: cRes[0][0].c, likeCount: Number(lRes[0][0].c), atCount: 0 });
  } catch (e) { mengxin_fail(res, '获取消息摘要失败：' + e.message); }
});

module.exports = router;
