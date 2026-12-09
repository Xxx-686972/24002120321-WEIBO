# 数据库文档（移动端微博复刻 · 三级项目）

作者：孟欣　学号：24002120321　时间：2026-12-04

- 数据库：MySQL 8，库名 `mengxin_weibo`（utf8mb4）
- 连接配置：`backend/.env`（root / Root@123456 / localhost）
- 建表脚本：`backend/mengxin_init.sql`（可重复执行）
- 一键重建：`cd backend && npm run init`（删除旧库 → 建库建表 → 写入演示数据）

## 表结构

### 1. mengxin_user 用户表

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT AUTO_INCREMENT PK | 用户id |
| username | VARCHAR(50) UNIQUE | 登录名（英文小写） |
| password | CHAR(200) | scrypt 加盐散列，格式 `salt:hash` |
| nickname | VARCHAR(50) | 昵称 |
| avatar | VARCHAR(255) | 头像地址，默认 /images/myavatar.jpg |
| role | ENUM('user','admin') | 角色 |
| token | VARCHAR(64) | 登录令牌（登录写入、退出置空） |
| created_at | DATETIME | 注册时间 |

### 2. mengxin_post 微博表

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT AUTO_INCREMENT PK | 微博id |
| user_id | INT | 作者用户id（索引） |
| content | TEXT | 正文 |
| image | VARCHAR(255) NULL | 配图地址 |
| category | ENUM('热点','科技','娱乐','体育','财经') | 分类 |
| is_video | TINYINT(1) | 是否视频微博 |
| reposts / comments / likes | INT | 转发 / 评论 / 点赞数 |
| created_at | DATETIME | 发布时间（索引） |

### 3. mengxin_comment 评论表

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT AUTO_INCREMENT PK | 评论id |
| post_id | INT | 所属微博id（索引） |
| user_id | INT | 评论人id |
| content | VARCHAR(500) | 评论内容 |
| created_at | DATETIME | 评论时间 |

### 4. mengxin_follow 关注关系表

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | INT AUTO_INCREMENT PK | 关系id |
| user_id / follow_id | INT | 关注人 / 被关注人（user_id 有索引） |

## 演示数据（npm run init 写入）

- 用户 8 人：mengxin（管理员）+ shuilebuqi、wenxiaodou、tangyuyuan、yulediyixian、kejibao、tiyuzhisheng、caijingzaoxiang，密码统一 `123456`
- 微博 13 条：覆盖全部 5 个分类与 2 条视频微博，created_at 分布在近 7 天内（供后台近 7 天趋势图展示）
- 评论 12 条、关注关系 6 条（mengxin 关注 2/4/5 号用户，用于首页"关注"Tab）

## ER 关系

mengxin_user 1—N mengxin_post（user_id）
mengxin_post 1—N mengxin_comment（post_id）
mengxin_user 1—N mengxin_comment（user_id）
mengxin_user N—N mengxin_user（mengxin_follow 中转）

## 附：AI 客服知识库（非数据库，2026-12-09 新增）

`backend/mengxin_kb.json` 为 AI 客服内置知识库（同步自四级项目 kb_store.json）：2 份文档 4 个片段（微博会员与钱包服务说明、微博社区规则与热搜机制），每片段含检索关键词，由 `/api/kefu/chat` 做关键词召回实现 RAG 问答。
