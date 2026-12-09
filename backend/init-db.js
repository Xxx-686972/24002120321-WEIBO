/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：数据库重建与演示数据初始化（重建 mengxin_weibo 库：8用户/13微博/12评论/关注关系，密码统一123456，微博时间分布近7天供图表展示）
 * 用法：npm run init
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

/**
 * 主要功能：scrypt 加盐散列种子密码（与接口注册逻辑保持一致）
 */
function mengxin_hash(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(password, salt, 64).toString('hex');
}

/**
 * 主要功能：重建数据库结构并写入演示数据
 */
async function mengxin_seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    allowPublicKeyRetrieval: true
  });
  await conn.query('DROP DATABASE IF EXISTS mengxin_weibo');
  console.log('[init] 旧库已删除');
  const sql = fs.readFileSync(path.join(__dirname, 'mengxin_init.sql'), 'utf8');
  await conn.query(sql);
  console.log('[init] 数据库与表结构已创建');

  // 用户（8人，密码统一 123456，mengxin 为管理员）
  const pwd = mengxin_hash('123456');
  const users = [
    [1, 'mengxin', '孟欣', '/images/myavatar.jpg', 'admin'],
    [2, 'shuilebuqi', '我瞌睡多iuk', '/images/avatar1.jpg', 'user'],
    [3, 'wenxiaodou', '温小逗_', '/images/avatar2.jpg', 'user'],
    [4, 'tangyuyuan', '糖鱼元', '/images/avatar3.jpg', 'user'],
    [5, 'yulediyixian', '娱乐第一线_', '/images/avatar4.jpg', 'user'],
    [6, 'kejibao', '科技每日推送', '/images/avatar2.jpg', 'user'],
    [7, 'tiyuzhisheng', '体育之声', '/images/avatar3.jpg', 'user'],
    [8, 'caijingzaoxiang', '财经早响', '/images/avatar4.jpg', 'user']
  ];
  for (const [id, username, nickname, avatar, role] of users) {
    await conn.query(
      'INSERT INTO mengxin_user (id, username, password, nickname, avatar, role) VALUES (?, ?, ?, ?, ?, ?)',
      [id, username, pwd, nickname, avatar, role]);
  }
  console.log('[init] 用户表写入 8 条');

  // 微博（13条，hoursAgo 分布在近7天内，供仪表盘近7天趋势图使用）
  const posts = [
    [1, 2, '热点', 1, '/images/post1.jpg', 2, 4, 34, 509, '#崔晋回应称家里没闹僵# 定性家庭琐事：崔晋称家人中没有任何一人说过谁与谁关系闹僵，母女间不愉快的时刻只占相处中的20%，且是暂时的。李勒优同步回应：她接受媒体采访时表示和晋妈“关系挺好的”，其余私人细节不便多谈。🔗网页链接'],
    [2, 3, '热点', 0, null, 8, 2, 12, 189, '#崔晋李勒优聊天记录# 聊天记录曝光后网友吵翻了，双方粉丝各执一词，吃瓜群众搬好小板凳坐等后续。'],
    [3, 5, '娱乐', 0, '/images/hotpost.jpg', 14, 6, 45, 732, '难怪李勒优和崔晋一家看着格格不入！这期动物园视频，崔晋一家三口一身大牌质感拉满，李勒优穿的却是平价普通衣服，走在路上一眼就能看出差别。'],
    [4, 4, '娱乐', 1, '/images/video-post.jpg', 26, 7, 25, 7731, '木兰小猪差点重回颜值巅峰期丨陈泽丨黑白丨刘军，这波操作直接封神，完整版戳评论区。'],
    [5, 6, '科技', 0, null, 34, 3, 18, 421, '#小米澎湃OS 3 正式推送# AI 全面融入系统：超级小爱可以跨应用执行任务，跨端互联速度提升40%，你的机型收到推送了吗？'],
    [6, 6, '科技', 0, null, 48, 5, 22, 610, '#华为Mate80 系列首销# 麒麟芯片 + 卫星通话 + 纯血鸿蒙，首日全渠道销量突破50万台，线下门店排起长队。'],
    [7, 7, '体育', 0, null, 55, 4, 31, 588, '#王楚钦晋级男单决赛# 4比2战胜对手，反手拧拉成功率高达78%，决赛将迎战老对手，期待巅峰对决！'],
    [8, 8, '财经', 0, null, 70, 9, 27, 456, 'A股三大指数集体收涨，新能源板块领涨超4%，两市成交额突破1.2万亿元，北向资金净买入超80亿元。'],
    [9, 8, '财经', 0, null, 92, 12, 40, 803, '#双十一全网战报# 开卖4小时全网销售额突破千亿，家电以旧换新补贴拉动明显，直播电商占比再创新高。'],
    [10, 5, '娱乐', 0, null, 108, 15, 58, 921, '#肖战演唱会退票规则公布# 主办方：开场前48小时可无条件退票，强实名制不可转赠，黄牛票清退行动同步启动。'],
    [11, 2, '热点', 0, null, 126, 8, 33, 677, '#曝胡先煦李宛妲买房# 知情人透露两人已在本市共同置业，时间线梳理：从剧组相识到领证买房仅两年。'],
    [12, 3, '热点', 0, null, 150, 5, 19, 342, '#金晨回应现发4更# 工作室晒出排练室视频：新专辑连更4首主打歌MV，感谢大家支持，接下来的舞台更值得期待。'],
    [13, 1, '热点', 0, null, 160, 1, 2, 66, '第一篇微博！这是我用 HTML5 + CSS3 + 原生 JavaScript + Node.js + MySQL 完成的微博复刻系统，欢迎大家注册体验～ #高级网页设计三级项目#']
  ];
  for (const [id, uid, cat, isVideo, img, hoursAgo, rp, cm, lk, content] of posts) {
    await conn.query(
      `INSERT INTO mengxin_post (id, user_id, content, image, category, is_video, reposts, comments, likes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, DATE_SUB(NOW(), INTERVAL ? HOUR))`,
      [id, uid, content, img, cat, isVideo, rp, cm, lk, hoursAgo]);
  }
  console.log('[init] 微博表写入 13 条（近7天分布）');

  // 评论（12条，时间在各微博发布之后）
  const comments = [
    [1, 1, 3, '晋妈和李勒优关系挺好的，一家人和和气气最重要', 1],
    [2, 1, 5, '继续关注后续回应，理性吃瓜', 1],
    [3, 3, 2, '确实一眼就能看出来', 13],
    [4, 3, 4, '这期视频太好笑了哈哈哈', 13],
    [5, 3, 1, '穿搭差距确实有点明显', 12],
    [6, 4, 2, '木兰小猪yyds', 25],
    [7, 4, 6, '陈泽这段太经典了', 24],
    [8, 7, 8, '王楚钦状态越来越好', 53],
    [9, 7, 3, '决赛加油！期待巅峰对决', 52],
    [10, 10, 4, '希望演唱会顺利举办', 106],
    [11, 10, 6, '退票规则早该出了', 105],
    [12, 8, 1, '新能源板块可以关注一波', 68]
  ];
  for (const [id, pid, uid, content, hoursAgo] of comments) {
    await conn.query(
      `INSERT INTO mengxin_comment (id, post_id, user_id, content, created_at)
       VALUES (?, ?, ?, ?, DATE_SUB(NOW(), INTERVAL ? HOUR))`,
      [id, pid, uid, content, hoursAgo]);
  }
  console.log('[init] 评论表写入 12 条');

  // 关注关系（孟欣关注 2/4/5，用于首页"关注"Tab）
  const follows = [[1, 2], [1, 4], [1, 5], [2, 1], [2, 5], [3, 1]];
  for (const [uid, fid] of follows) {
    await conn.query('INSERT INTO mengxin_follow (user_id, follow_id) VALUES (?, ?)', [uid, fid]);
  }
  console.log('[init] 关注关系写入 6 条');

  await conn.end();
  console.log('[init] 全部完成！管理员账号 mengxin / 123456，普通账号如 shuilebuqi / 123456');
}

mengxin_seed().catch(e => { console.error('[init] 失败：', e.message); process.exit(1); });
