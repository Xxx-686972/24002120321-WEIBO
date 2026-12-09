# agents.md 项目开发约束规则

项目名称：移动端微博复刻｜高级网页设计I 三级综合项目
开发者：孟欣，学号：24002120321

> AI 必须严格遵守下面全部约束，生成代码全部符合课程实验指导书要求，违反规则代码需要立刻重写。

## 一、技术栈强制约束【最高优先级，绝对禁止】

### 允许使用
1. HTML5、原生 CSS3、原生 JavaScript ES6+，DOM 原生 API（querySelector、addEventListener、URLSearchParams、fetch 等）
2. 允许库（全部下载到本地目录引入，禁止 CDN）：Swiper、ECharts、animate.css、iconfont 字体文件（本地 fonts/images 文件夹）

### 严禁使用（出现任意一项直接拒绝生成）
1. 禁止 Vue、React、Angular、jQuery、Bootstrap、Tailwind、任何第三方 UI 组件库
2. 禁止任何 CDN 在线资源，所有 js、css、字体、图片必须存放在本地项目文件夹 images/ css/ js/ fonts/
3. 禁止使用汉字命名：文件名、html、css、js、文件夹、css 类名、变量名、数据库表名，全部英文小写

## 二、命名规范

所有新增的类名、CSS 变量、变量、函数一律以本人姓名拼音 mengxin 开头（如 `.mengxin_post`、`--mengxin_brand`、`function mengxin_loadPage()`）。

## 三、功能要求（对应实验指导书）

1. 前台页面 ≥8 个：首页、分类列表、微博详情、登录、注册、个人中心（必选）+ 视频、消息、发现
2. 后端接口 ≥5 个：微博列表 / 详情 / 搜索等，统一响应格式 `{ code, message, data }`
3. JS 效果 ≥6 种（覆盖 ≥3 类）、动画 ≥3 种（覆盖 ≥2 类：transition / @keyframes / Canvas）
4. 登录注册 + token 登录态保持 + 高阶项：scrypt 密码加密、Canvas 图形验证码
5. PC 管理后台：用户 / 微博 / 评论三实体增删改查 + 关键词搜索 + 分页 + 鉴权拦截 + ECharts 仪表盘（真实接口数据）
6. LLM 调用 ≥2 项：AI 微博摘要、AI 客服多轮对话（知识库 RAG 问答）（硅基流动大模型，API Key 仅保存在后端 .env）
7. 每个新 HTML 文件头部有作者/学号/时间注释；每个 JS 函数上方有「主要功能」注释
8. 数据库 MySQL：库名 mengxin_weibo，表 mengxin_user / mengxin_post / mengxin_comment / mengxin_follow，可通过 `npm run init` 一键重建

## 四、运行环境

- 后端：Node.js + Express，端口 **8321**，MySQL（root / Root@123456）
- 启动：`cd backend && npm install && npm run init && npm start`
- 前台：http://localhost:8321/index.html　后台：http://localhost:8321/admin.html
