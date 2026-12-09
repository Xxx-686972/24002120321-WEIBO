# 移动端微博复刻｜高级网页设计I 三级综合项目

孟欣（学号 24002120321）的三级项目：基于 HTML5 + 原生 CSS3 + 原生 JavaScript + Node.js(Express) + MySQL 的移动端微博复刻系统，含前台 10 页、PC 管理后台与 AI 微博摘要、AI 客服。

## 技术栈

- 前台：原生 HTML/CSS/JS（ES6+），iconfont 本地图标，ECharts 本地文件，无任何 CDN 与框架
- 后端：Node.js + Express + mysql2 + dotenv，端口 8321
- 数据库：MySQL 8，库名 `mengxin_weibo`
- 大模型：硅基流动 Qwen2.5-7B-Instruct（API Key 仅存于 `backend/.env`），驱动 AI 微博摘要与 AI 客服（知识库 RAG 问答）

## 快速开始

```bash
cd backend
npm install                 # 安装依赖（首次）
npm run init                # 重建数据库并写入演示数据（8用户/13微博/12评论）
npm start                   # 启动服务，端口 8321
```

浏览器打开：

| 地址 | 说明 |
| --- | --- |
| http://localhost:8321/index.html | 前台首页（推荐流） |
| http://localhost:8321/admin.html | PC 管理后台 |

## 测试账号

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| mengxin | 123456 | 管理员 |
| shuilebuqi / wenxiaodou / tangyuyuan 等 | 123456 | 普通用户 |

## 页面清单（10 前台 + 1 后台）

index（首页推荐流） / list（分类列表） / detail（微博详情+AI摘要+评论） / login（登录+Canvas验证码） / register（注册） / profile（个人中心） / video（视频页） / message（消息） / search（发现·热搜榜+搜索） / kefu（AI客服·知识库问答） / admin（管理后台）

## 文档

- 接口文档：`24002120321-mengxin-interface.md`
- 数据库文档：`24002120321-mengxin-database.md`
- 提示词记录：`24002120321-mengxin-prompt.md`
