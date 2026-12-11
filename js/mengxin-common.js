/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 使用大模型：GLM-5.3-FlashX
 * 主要功能：前端公共脚本 —— 接口请求封装、登录态管理、统一提示、时间格式化、帖子卡片渲染与点赞交互
 */

/**
 * 主要功能：读取本地保存的登录令牌
 */
function mengxin_getToken() {
  return localStorage.getItem('mengxin_token') || '';
}

/**
 * 主要功能：保存登录令牌与用户信息到 localStorage（登录态保持）
 */
function mengxin_setAuth(token, user) {
  localStorage.setItem('mengxin_token', token);
  localStorage.setItem('mengxin_user', JSON.stringify(user));
}

/**
 * 主要功能：读取本地缓存的用户信息
 */
function mengxin_getUser() {
  try { return JSON.parse(localStorage.getItem('mengxin_user') || 'null'); }
  catch (e) { return null; }
}

/**
 * 主要功能：清空本地登录态（退出登录时调用）
 */
function mengxin_clearAuth() {
  localStorage.removeItem('mengxin_token');
  localStorage.removeItem('mengxin_user');
}

/**
 * 主要功能：统一接口请求封装，自动携带 Bearer token，返回统一格式 {code,message,data}
 */
async function mengxin_api(path, options) {
  options = options || {};
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  if (mengxin_getToken()) headers['Authorization'] = 'Bearer ' + mengxin_getToken();
  const res = await fetch(path, Object.assign({}, options, { headers: headers }));
  return res.json();
}

/**
 * 主要功能：静态托管降级——接口不可用（GitHub Pages 演示）时使用内置种子数据渲染列表
 * 依赖页面全局变量：mengxin_page / mengxin_finished / mengxin_postCard / #mengxin_feed / #mengxin_loadTip
 */
function mengxin_seedFallback(tip) {
  if (typeof mengxin_SEED === 'undefined') { tip.textContent = '服务连接失败，请确认后端已启动'; return; }
  window.mengxin_page++;
  var feed = document.getElementById('mengxin_feed');
  var start = (window.mengxin_page - 1) * 5;
  var list = mengxin_SEED.data.list.slice(start, start + 5);
  feed.insertAdjacentHTML('beforeend', list.map(mengxin_postCard).join(''));
  if (start + 5 >= mengxin_SEED.data.total) {
    window.mengxin_finished = true;
    tip.textContent = '— 静态演示数据（完整功能请本地运行后端）—';
  } else {
    tip.textContent = '静态演示数据 · 上滑加载更多';
  }
}

/**
 * 主要功能：页面顶部统一提示气泡（2秒后自动消失）
 */
function mengxin_toast(msg) {
  var el = document.querySelector('.mengxin_toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'mengxin_toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('mengxin_toast-show');
  clearTimeout(el._mengxinTimer);
  el._mengxinTimer = setTimeout(function () { el.classList.remove('mengxin_toast-show'); }, 2000);
}

/**
 * 主要功能：HTML 特殊字符转义，防止内容注入
 */
function mengxin_escape(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/**
 * 主要功能：把正文中的 #话题# 文字渲染为橙色话题样式
 */
function mengxin_topicHtml(text) {
  return mengxin_escape(text).replace(/#([^#\n]{1,30})#/g, '<span class="mengxin_topic">#$1#</span>');
}

/**
 * 主要功能：把接口返回的时间转为展示文案（刚刚 / x分钟前 / x小时前 / MM-DD）
 */
function mengxin_timeText(t) {
  var d = new Date(t);
  if (isNaN(d.getTime())) return '';
  var diff = Date.now() - d.getTime();
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
  var mm = ('0' + (d.getMonth() + 1)).slice(-2);
  var dd = ('0' + d.getDate()).slice(-2);
  return mm + '-' + dd;
}

/**
 * 主要功能：渲染一条微博帖子卡片（首页/分类列表/搜索结果共用）
 */
function mengxin_postCard(p) {
  var imgHtml = '';
  if (p.image) {
    imgHtml = '<div class="mengxin_post-video" style="width:66%"><img src="' + mengxin_escape(p.image) + '" alt="微博配图" loading="lazy"></div>';
  }
  return '' +
    '<article class="mengxin_post" data-id="' + p.id + '" onclick="location.href=\'detail.html?id=' + p.id + '\'">' +
      '<div class="mengxin_post-header">' +
        '<div class="mengxin_avatar-wrap">' +
          '<img class="mengxin_avatar" src="' + mengxin_escape(p.avatar || './images/myavatar.jpg') + '" alt="头像">' +
          '<span class="mengxin_v-badge">V</span>' +
        '</div>' +
        '<div class="mengxin_post-user">' +
          '<div class="mengxin_post-name">' + mengxin_escape(p.nickname) + ' <span class="mengxin_crown">👑</span></div>' +
          '<div class="mengxin_post-meta">' + mengxin_timeText(p.created_at) + ' 来自 微博网页版</div>' +
        '</div>' +
        '<span class="mengxin_post-arrow">⌄</span>' +
      '</div>' +
      '<div class="mengxin_post-text">' + mengxin_topicHtml(p.content) + '</div>' +
      imgHtml +
      '<div class="mengxin_comment-row">' +
        '<img src="./images/myavatar.jpg" alt="我的头像">' +
        '<div class="mengxin_comment-input">发条评论说说你的看法吧</div>' +
      '</div>' +
      '<div class="mengxin_post-actions">' +
        '<span class="mengxin_action" onclick="event.stopPropagation();mengxin_actIcon(this)">' +
          '<svg class="mengxin_icon mengxin_icon-o" aria-hidden="true"><use xlink:href="#icon-zhuanfa1"></use></svg><span>' + p.reposts + '</span>' +
        '</span>' +
        '<span class="mengxin_action" onclick="event.stopPropagation();mengxin_actIcon(this)">' +
          '<svg class="mengxin_icon mengxin_icon-o" aria-hidden="true"><use xlink:href="#icon-pinglun"></use></svg><span>' + p.comments + '</span>' +
        '</span>' +
        '<span class="mengxin_action mengxin_like-btn" onclick="event.stopPropagation();mengxin_like(this,' + p.id + ')">' +
          '<svg class="mengxin_icon mengxin_icon-o" aria-hidden="true"><use xlink:href="#icon-dianzan1"></use></svg><span>' + p.likes + '</span>' +
        '</span>' +
      '</div>' +
    '</article>';
}

/**
 * 主要功能：转发/评论图标点击变橙高亮（再次点击取消），带弹跳动画
 */
function mengxin_actIcon(el) {
  el.classList.remove('mengxin_like-bounce');
  void el.offsetWidth;
  el.classList.add('mengxin_like-bounce');
  el.classList.toggle('mengxin_act-on');
}

/**
 * 主要功能：点赞交互（缩放动画 + 调用点赞接口 + 数字更新；未登录跳转登录页）
 */
async function mengxin_like(el, postId) {
  if (!mengxin_getToken()) {
    mengxin_toast('点赞前请先登录');
    setTimeout(function () { location.href = 'login.html?from=' + encodeURIComponent(location.pathname + location.search); }, 800);
    return;
  }
  el.classList.remove('mengxin_like-bounce');
  void el.offsetWidth;
  el.classList.add('mengxin_like-bounce');
  var json = await mengxin_api('/api/post/like', { method: 'POST', body: JSON.stringify({ postId: postId }) });
  if (json.code === 0) {
    el.querySelector('span').textContent = json.data.likes;
    el.classList.add('mengxin_liked');
    mengxin_toast('点赞成功');
  } else {
    if (json.code === 401) { mengxin_clearAuth(); }
    mengxin_toast(json.message);
  }
}

/**
 * 主要功能：底部导航公共渲染（各页面复用，active 参数指定高亮页）
 */
function mengxin_bottomNav(active) {
  document.write(
    '<nav class="mengxin_bottom-nav">' +
    '<a href="index.html" class="mengxin_tab-item' + (active === 'index' ? ' mengxin_active' : '') + '"><svg class="mengxin_icon" aria-hidden="true"><use xlink:href="#icon-shouye"></use></svg><span>首页</span></a>' +
    '<a href="video.html" class="mengxin_tab-item' + (active === 'video' ? ' mengxin_active' : '') + '"><svg class="mengxin_icon" aria-hidden="true"><use xlink:href="#icon-video"></use></svg><span>视频</span></a>' +
    '<a href="search.html" class="mengxin_tab-item' + (active === 'search' ? ' mengxin_active' : '') + '"><svg class="mengxin_icon" aria-hidden="true"><use xlink:href="#icon-faxian1"></use></svg><span>发现</span></a>' +
    '<a href="message.html" class="mengxin_tab-item' + (active === 'message' ? ' mengxin_active' : '') + '"><svg class="mengxin_icon" aria-hidden="true"><use xlink:href="#icon-xiaoxi1"></use></svg><span>消息</span><span class="mengxin_budge-num">25</span></a>' +
    '<a href="profile.html" class="mengxin_tab-item' + (active === 'profile' ? ' mengxin_active' : '') + '"><svg class="mengxin_icon" aria-hidden="true"><use xlink:href="#icon-wode1"></use></svg><span>我</span></a>' +
    '</nav>');
}
