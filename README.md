# 移动端微博复刻｜高级网页设计I 三级综合项目

孟欣（学号 24002120321）的三级项目：基于 HTML5 + 原生 CSS3 + 原生 JavaScript + Node.js(Express) + MySQL 的移动端微博复刻系统，含前台 10 页、PC 管理后台、AI 微博摘要与 AI 客服（知识库 RAG 问答）。

## 一、项目介绍

本项目以手机版微博 App 为参考进行 1:1 布局复刻，是一个"移动端优先"的前后端分离全栈项目：

- 前台 10 页：推荐流、分类浏览、微博详情（含 AI 摘要 + 评论）、登录/注册、个人中心、视频、消息、发现（热搜榜 + 搜索）、AI 客服
- PC 管理后台 1 页：数据仪表盘（ECharts）+ 用户/微博/评论三实体增删改查 + 搜索分页 + 鉴权拦截
- 后端 19 个 REST 接口：统一响应格式 `{ code, message, data }`，token 登录态保持
- 数据库 4 张表：`mengxin_user` / `mengxin_post` / `mengxin_comment` / `mengxin_follow`，一键脚本重建
- LLM 大模型 2 项：AI 微博摘要、AI 客服多轮对话（知识库 RAG，检索《微博会员与钱包服务说明》《社区规范与热搜机制说明》）

## 二、技术架构

- 前台（原生，零依赖框架）
  - `*.html`：11 个页面（10 前台 + 1 后台），全部本地引用资源
  - `css/`：全部原生 CSS3，CSS 变量定义主题色（微博橙 `--mengxin_brand`），类名前缀 `mengxin_`
  - `js/`：`mengxin-common.js` 公共函数（fetch 封装/token/吐司），其余为各页面脚本
  - `fonts/`：iconfont 本地字体图标 + `iconfont-extra.js` 自绘 SVG 图标
  - `images/`：头像、微博配图、视频封面，全部本地资源，无任何 CDN
- 后端（路径 A：Node.js + Express + MySQL）
  - `backend/server.js`：Express 服务，端口 8321，托管静态页面与 `/api` 接口
  - `backend/routes/`：按模块拆分接口（用户/微博/评论/关注/管理/AI）
  - `backend/init-db.js`：建库建表 + 种子数据一键重建（`npm run init`）
  - `backend/.env`：数据库密码与硅基流动 API Key（不进 Git，已加入 .gitignore）
- 数据层（MySQL 8，库名 `mengxin_weibo`）
  - `mengxin_user`：8 用户，密码 scrypt 加密（高阶项），含 token 字段
  - `mengxin_post`：13 微博，含分类/转评赞计数/近 7 天时间分布（供仪表盘折线图）
  - `mengxin_comment`：12 评论　`mengxin_follow`：6 关注关系
- 登录方案：注册/登录 → Canvas 图形验证码（高阶项）→ token 写库 → 前端 localStorage 保持登录态 → 后台接口鉴权拦截

## 三、页面清单（10 前台 + 1 后台，层级三级）

| 页面 | 层级 | 说明 |
| --- | --- | --- |
| index.html | 一级（首页） | 推荐流/关注流切换、上滑分页、点赞爱心粒子 |
| list.html | 二级（分类浏览） | 分类胶囊（橙色高亮）、搜索分页 |
| detail.html | 三级（内容页） | 微博详情、AI 摘要、评论列表、URL 参数传参 |
| login.html | 不计入页数 | 登录 + Canvas 验证码 |
| register.html | 不计入页数 | 注册 |
| profile.html | 一级（个人中心） | 八宫格、签到、钱包、数据栏、超话社区 |
| video.html | 一级（视频） | 竖版视频流、播放 |
| message.html | 一级（消息） | 消息列表（含 AI 客服入口） |
| search.html | 一级（发现） | 热搜榜、分类简报、实时搜索 |
| kefu.html | 一级（AI 客服） | 多轮对话、知识库 RAG、输入动效 |
| admin.html | PC 后台 | ECharts 仪表盘 + 三实体管理 |

## 四、JavaScript 效果（9 个，覆盖 4 类）

1. 首页上滑触底加载 + 分页（fetch 异步加载 + Spinner）
2. 底部导航 Tab 切换 + 页面数据切换
3. 点赞爱心粒子（Canvas 动画）+ 点赞数实时增减
4. Canvas 图形验证码（随机字符绘制 + 干扰线，点击刷新）
5. 分类胶囊点击高亮（渐变过渡 + 放大动画）
6. 互动图标点击变橙 + 弹跳动画（转/评/赞）
7. 详情页图片全屏查看（点击放大/关闭）
8. AI 客服"正在输入"三点动画 + 打字机式消息流
9. 管理后台增删改查弹窗 + 删除确认 + Toast 提示

动画覆盖：transition（胶囊/图标渐变）、@keyframes（Spinner/爱心粒子/弹跳）、Canvas（粒子/验证码），共 3 类 ≥6 处。

## 五、安装与运行指南

```bash
cd backend
npm install                 # 安装依赖（首次）
npm run init                # 重建数据库并写入演示数据（8用户/13微博/12评论）
npm start                   # 启动服务，端口 8321
```

或双击项目根目录 `start.bat` 一键启动（自动起服务并打开浏览器）。

| 地址 | 说明 |
| --- | --- |
| http://localhost:8321/index.html | 前台首页（推荐流） |
| http://localhost:8321/admin.html | PC 管理后台 |

- 前提：本机已安装 Node.js 18+ 与 MySQL 8，数据库账号密码配置于 `backend/.env`
- 前台页面必须通过 http://localhost:8321 访问（前后端分离，`file://` 直开无法调用接口）

## 六、在线演示与源码

- 源码仓库（Git 发布，14 次功能性提交）：https://github.com/Xxx-686972/24002120321-WEIBO
- 在线页面（GitHub Pages 静态演示，数据为接口同款种子数据）：https://xxx-686972.github.io/24002120321-WEIBO/index.html
- 说明：Pages 为静态托管，登录/点赞/AI 等需数据库的功能请在本地运行后端体验

## 七、目录结构

```
三级项目/
├── index.html            # 首页（推荐/关注流）
├── list.html             # 分类浏览页
├── detail.html           # 微博详情页
├── search.html           # 发现页（热搜/搜索）
├── video.html            # 视频页
├── message.html          # 消息页
├── profile.html          # 个人中心
├── kefu.html             # AI 客服页
├── login.html            # 登录页（Canvas 验证码）
├── register.html         # 注册页
├── admin.html            # PC 管理后台
├── start.bat             # 一键启动脚本
├── css/                  # 全部样式（mengxin_ 前缀）
├── js/                   # 公共函数与各页面脚本
├── fonts/                # iconfont 本地字体图标
├── images/               # 头像/配图/视频封面（本地资源）
├── backend/
│   ├── server.js         # Express 入口（端口 8321）
│   ├── routes/           # 接口模块（用户/微博/评论/管理/AI）
│   ├── init-db.js        # 建库建表 + 种子数据
│   ├── kb/               # AI 客服知识库（2 文档 4 片段）
│   └── .env              # 数据库密码与 LLM API Key（不进 Git）
├── README.md
├── AGENTS.md             # 项目开发约束规则
├── 24002120321-mengxin-interface.md   # 接口文档（19 接口）
├── 24002120321-mengxin-database.md    # 数据库文档
├── 24002120321-mengxin-prompt.md      # AI 提示词记录（13 条）
└── 24002120321-mengxin-report.doc     # 项目报告
```

## 八、测试账号

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| mengxin | 123456 | 管理员 |
| shuilebuqi / wenxiaodou / tangyuyuan 等 | 123456 | 普通用户 |

## 九、AI 使用说明

本项目使用 AI（Trae）辅助完成整体结构规划、页面搭建与样式编写、接口与数据库脚本生成、数据校对与功能调试，并按要求记录提示词（见 `24002120321-mengxin-prompt.md`，13 条）。LLM 功能（AI 摘要、AI 客服）通过硅基流动 API 真实调用，API Key 仅保存于 `backend/.env`，符合课程"鼓励使用 AI"的要求。
