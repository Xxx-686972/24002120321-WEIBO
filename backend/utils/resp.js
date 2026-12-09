/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：统一接口响应格式 { code, message, data }
 */

/**
 * 主要功能：成功响应，code 固定为 0
 */
function mengxin_ok(res, data = null, message = 'success') {
  res.json({ code: 0, message, data });
}

/**
 * 主要功能：失败响应，code 非 0（401 未登录 / 403 无权限 / 1 业务错误）
 */
function mengxin_fail(res, message = 'error', code = 1) {
  res.json({ code, message, data: null });
}

module.exports = { mengxin_ok, mengxin_fail };
