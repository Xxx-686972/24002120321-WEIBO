# 接口文档（移动端微博复刻 · 三级项目）

作者：孟欣　学号：24002120321　时间：2026-12-04（2026-12-09 增补 AI 客服模块）

基础地址：`http://localhost:8321`，除静态资源外所有接口以 `/api` 开头。

## 一、统一响应格式

```json
{ "code": 0, "message": "success", "data": { } }
```

- `code = 0` 成功；`401` 未登录/token 失效；`403` 无权限；`1` 业务错误；`404` 接口不存在
- 登录后的接口在请求头携带：`Authorization: Bearer <token>`

## 二、用户模块 /api/user

| 方法 | 路径 | 参数 | 说明 |
| --- | --- | --- | --- |
| POST | /api/user/register | body: username, password, nickname | 注册（用户名3-20位字母数字下划线，密码≥6位，scrypt加密存储），成功直接返回 token |
| POST | /api/user/login | body: username, password | 登录，返回 `{token, user:{id,username,nickname,avatar,role}}` |
| GET | /api/user/me | Header token | 当前用户信息 + 统计 `{stats:{postCount,followCount,fansCount}}` |
| POST | /api/user/logout | Header token | 退出登录，服务端清除 token |
| GET | /api/user/message | Header token | 消息页互动摘要 `{commentCount, likeCount, atCount}` |

## 三、微博模块 /api/post

| 方法 | 路径 | 参数 | 说明 |
| --- | --- | --- | --- |
| GET | /api/post/list | query: page, pageSize, category(可选), keyword(可选), scope=mine/follow(可选) | 分页列表，返回 `{list, total, page, pageSize}`，list 元素含 id/content/image/category/is_video/reposts/comments/likes/created_at/nickname/avatar |
| GET | /api/post/detail | query: id | 微博详情（含作者昵称头像） |
| POST | /api/post/like | body: postId（需登录） | 点赞 +1，返回最新 `{likes}` |
| GET | /api/post/video | 无 | 视频微博流（is_video=1，最新10条） |
| GET | /api/post/hot | 无 | 热搜榜（按点赞数倒序前10条） |

## 四、评论模块 /api/comment

| 方法 | 路径 | 参数 | 说明 |
| --- | --- | --- | --- |
| GET | /api/comment/list | query: postId, page, pageSize | 某微博的评论分页列表 |
| POST | /api/comment/add | body: postId, content（需登录） | 发表评论，评论数 +1，返回新评论 |

## 五、AI 模块 /api/ai

| 方法 | 路径 | 参数 | 说明 |
| --- | --- | --- | --- |
| POST | /api/ai/summary | body: postId（需登录） | 调用硅基流动大模型生成 60 字内微博摘要，返回 `{summary}`；API Key 仅存于后端 .env |

## 五B、AI 客服模块 /api/kefu（2026-12-09 新增，同步自四级项目 LLM 客服）

| 方法 | 路径 | 参数 | 说明 |
| --- | --- | --- | --- |
| POST | /api/kefu/chat | body: `messages:[{role,content}]`（最近12条）、`useKB`（可选，默认 true）（需登录） | 客服小助手"围围"多轮对话；useKB=true 时按关键词检索内置知识库（会员钱包/社区规则/热搜机制），命中片段注入系统提示词做 RAG 问答，返回 `{reply, sources:["知识库文件名"]}` |

请求示例：

```json
{ "messages": [{ "role": "user", "content": "微博会员年卡多少钱？怎么开通？" }], "useKB": true }
```

响应示例：

```json
{ "code": 0, "message": "客服回复成功", "data": { "reply": "年卡88元/年，相当于每月约7.3元…", "sources": ["微博会员与钱包服务说明.docx"] } }
```

## 六、管理后台 /api/admin（全部需要管理员 token）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/admin/stats | 仪表盘：`{userCount, postCount, commentCount, sumLikes, categoryCounts, weekTrend}` |
| GET | /api/admin/:entity/list | entity = user / post / comment；query: keyword(模糊搜索), page, pageSize |
| POST | /api/admin/:entity/add | 新增（user 实体密码可传 password，留空默认 123456，scrypt 加密） |
| PUT | /api/admin/:entity/update | 更新（body 携带 id 与白名单字段） |
| DELETE | /api/admin/:entity/delete?id=x | 删除（不可删除当前登录管理员） |

## 七、接口测试记录（2026-12-04）

Node 脚本回归 33 项断言全部通过，覆盖：静态资源、列表分页/分类/关键词、详情、评论分页与发表、点赞鉴权与计数、热搜、视频流、注册/重复注册/错误密码/登录、me 统计、消息摘要、AI 摘要（真实大模型返回）、管理员鉴权 403、仪表盘统计、三实体增删改查、退出登录 token 失效。

AI 客服接口实测（2026-12-09）：未登录返回 401；"会员年卡价格"命中《微博会员与钱包服务说明.docx》并按知识库作答；"谣言禁言/信用分"命中《微博社区规则与热搜机制.docx》；普通闲聊不命中知识库正常回复；免费大模型 Key 触发限流时返回 429 的友好提示"提问太频繁啦，休息一下再问我吧～"。
