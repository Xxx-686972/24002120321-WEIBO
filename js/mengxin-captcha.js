/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-04
 * 主要功能：Canvas 图形验证码——随机4位字符绘制到画布（含干扰线与噪点），支持点击刷新与本地校验
 */

var mengxin_captchaCode = '';

/**
 * 主要功能：在指定画布上生成并绘制随机验证码，返回本次验证码内容
 */
function mengxin_drawCaptcha(canvas) {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var code = '';
  for (var i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  mengxin_captchaCode = code;
  var ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // 背景渐变
  var bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, '#fff3e6');
  bg.addColorStop(1, '#ffe6cc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // 干扰线
  for (var j = 0; j < 4; j++) {
    ctx.strokeStyle = 'rgba(255,' + (100 + Math.floor(Math.random() * 80)) + ',30,.35)';
    ctx.beginPath();
    ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.stroke();
  }
  // 噪点
  for (var k = 0; k < 24; k++) {
    ctx.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.12) + ')';
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
  }
  // 逐字符绘制（随机颜色与旋转）
  for (var n = 0; n < code.length; n++) {
    ctx.save();
    ctx.font = 'bold ' + (20 + Math.floor(Math.random() * 6)) + 'px Arial';
    ctx.fillStyle = ['#ff6f1e', '#d35400', '#e67e22', '#c0392b'][n % 4];
    ctx.translate(16 + n * 24, canvas.height / 2 + 7);
    ctx.rotate((Math.random() - 0.5) * 0.5);
    ctx.fillText(code[n], -8, 0);
    ctx.restore();
  }
  return code;
}

/**
 * 主要功能：校验用户输入的验证码是否正确（忽略大小写）
 */
function mengxin_checkCaptcha(input) {
  return String(input || '').toUpperCase() === mengxin_captchaCode;
}
