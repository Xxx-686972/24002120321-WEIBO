/**
 * 作者：孟欣  学号：24002120321  建立时间：2026-12-09
 * 主要功能：LLM 客服模块路由 —— 微博客服小助手多轮对话（知识库 RAG 检索增强，密钥仅存于后端 .env）
 */
const express = require('express');
const fs = require('fs');
const path = require('path');
const { mengxin_ok, mengxin_fail } = require('../utils/resp');
const { mengxin_auth } = require('../middleware/auth');

const router = express.Router();

/* 内置客服知识库（同步自四级项目 kb_store.json：会员钱包 + 社区规则热搜机制） */
const mengxin_kbFiles = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../mengxin_kb.json'), 'utf8')
).files;

/**
 * 主要功能：知识库检索 —— 按关键词命中数为片段打分，返回最相关的若干片段
 */
function mengxin_retrieve(question, topN) {
  const hits = [];
  mengxin_kbFiles.forEach(function (f) {
    f.chunks.forEach(function (c) {
      let score = 0;
      c.keywords.forEach(function (kw) { if (question.indexOf(kw) !== -1) score++; });
      if (score > 0) hits.push({ file: f.name, text: c.text, score: score });
    });
  });
  hits.sort(function (a, b) { return b.score - a.score; });
  return hits.slice(0, topN || 4);
}

/**
 * 主要功能：AI 客服多轮对话（需登录）—— 最近12条历史 + 可选知识库片段交给大模型，返回回复与知识库来源
 */
router.post('/chat', mengxin_auth, async (req, res) => {
  try {
    const body = req.body || {};
    const history = Array.isArray(body.messages) ? body.messages : [];
    const useKB = body.useKB !== false;
    const valid = history
      .filter(function (m) {
        return m && (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' && m.content.trim();
      })
      .map(function (m) { return { role: m.role, content: m.content.slice(0, 500) }; });
    if (!valid.length || valid[valid.length - 1].role !== 'user') {
      return mengxin_fail(res, '消息不能为空');
    }

    /* RAG：按最后一条用户提问检索知识库片段 */
    let kbBlock = '', sources = [];
    if (useKB) {
      const lastUser = [...valid].reverse().find(function (m) { return m.role === 'user'; });
      const hits = mengxin_retrieve(lastUser.content, 4);
      if (hits.length) {
        kbBlock = '以下是知识库中与问题相关的参考资料，请优先依据它回答；若资料不足以回答，再结合常识，并明确说明"知识库中未提到"：\n\n' +
          hits.map(function (h, i) {
            return '【资料' + (i + 1) + '·来自《' + h.file + '》】\n' + h.text;
          }).join('\n\n');
        sources = [...new Set(hits.map(function (h) { return h.file; }))];
        console.log('[kefu][RAG] 召回片段：', sources);
      }
    }

    /* 系统提示词 + 可选知识库资料 + 最近 12 条历史（压缩上下文） */
    const messages = [
      { role: 'system', content: '你是微博官方客服小助手"围围"，语气亲切专业，用简短中文回答用户关于微博使用的问题（如账号、会员、热搜、评论、私信等），单次回复不超过120字。' }
    ];
    if (kbBlock) messages.push({ role: 'system', content: kbBlock });
    messages.push(...valid.slice(-12));

    const apiKey = process.env.SILICONFLOW_API_KEY;
    const apiUrl = process.env.SILICONFLOW_API_URL;
    const model = process.env.SILICONFLOW_MODEL;
    console.log('[kefu] 模型：', model, '| 消息数：', messages.length);
    const resp = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 300,
        temperature: 0.6
      })
    });
    if (!resp.ok) {
      console.error('[kefu] LLM接口异常：HTTP', resp.status);
      if (resp.status === 429) return mengxin_fail(res, '提问太频繁啦，休息一下再问我吧～');
      return mengxin_fail(res, '大模型接口返回异常：' + resp.status);
    }
    const json = await resp.json();
    const reply = json.choices && json.choices[0] && json.choices[0].message
      ? json.choices[0].message.content.trim() : '';
    if (!reply) return mengxin_fail(res, '大模型未返回回复内容');
    mengxin_ok(res, { reply, sources }, '客服回复成功');
  } catch (e) {
    console.error('[kefu] 出错：', e.message);
    mengxin_fail(res, '客服暂时开小差了，请稍后再试');
  }
});

module.exports = router;
