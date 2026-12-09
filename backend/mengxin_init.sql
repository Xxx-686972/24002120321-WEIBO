-- ============================================================
-- 作者：孟欣  学号：24002120321  建立时间：2026-12-04
-- 功能名称：三级项目数据库结构脚本（库名 mengxin_weibo，可重复执行重建表结构）
-- ============================================================
CREATE DATABASE IF NOT EXISTS mengxin_weibo DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE mengxin_weibo;

-- 用户表（密码使用 scrypt 加盐散列存储，token 用于登录态保持）
CREATE TABLE IF NOT EXISTS mengxin_user (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '登录名（英文小写）',
  password CHAR(200) NOT NULL COMMENT 'scrypt散列 salt:hash',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  avatar VARCHAR(255) DEFAULT '/images/myavatar.jpg' COMMENT '头像地址',
  role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  token VARCHAR(64) DEFAULT NULL COMMENT '登录令牌',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 微博帖子表
CREATE TABLE IF NOT EXISTS mengxin_post (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '作者用户id',
  content TEXT NOT NULL COMMENT '正文',
  image VARCHAR(255) DEFAULT NULL COMMENT '配图地址',
  category ENUM('热点','科技','娱乐','体育','财经') NOT NULL DEFAULT '热点' COMMENT '分类',
  is_video TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否视频微博',
  reposts INT NOT NULL DEFAULT 0 COMMENT '转发数',
  comments INT NOT NULL DEFAULT 0 COMMENT '评论数',
  likes INT NOT NULL DEFAULT 0 COMMENT '点赞数',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  KEY idx_post_user (user_id),
  KEY idx_post_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='微博帖子表';

-- 评论表
CREATE TABLE IF NOT EXISTS mengxin_comment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL COMMENT '所属微博id',
  user_id INT NOT NULL COMMENT '评论人id',
  content VARCHAR(500) NOT NULL COMMENT '评论内容',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  KEY idx_comment_post (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

-- 关注关系表
CREATE TABLE IF NOT EXISTS mengxin_follow (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '关注人id',
  follow_id INT NOT NULL COMMENT '被关注人id',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY idx_follow_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='关注关系表';
