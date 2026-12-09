/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：MySQL 连接池创建与数据库结构初始化
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mengxin_weibo',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true
});

/**
 * 主要功能：读取 mengxin_init.sql 建库建表（可重复执行，不存在才创建）
 */
async function mengxin_initSchema() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    allowPublicKeyRetrieval: true
  });
  const sql = fs.readFileSync(path.join(__dirname, '..', 'mengxin_init.sql'), 'utf8');
  await conn.query(sql);
  await conn.end();
}

module.exports = { pool, mengxin_initSchema };
