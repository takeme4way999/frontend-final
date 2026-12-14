/* 时间：2026-12-10 | 大模型：Codex（GPT-6） */
import { xtx_fail } from '../controllers/xtx_http.js';

export function xtx_llmConfig(xtx_missingMessage) {
  const xtx_deepseekKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (xtx_deepseekKey) {
    return {
      endpoint: new URL('https://api.deepseek.com/chat/completions'),
      key: xtx_deepseekKey,
      model: process.env.DEEPSEEK_MODEL?.trim() || 'deepseek-flash',
      deepseek: true
    };
  }
  const xtx_base = process.env.LLM_BASE_URL?.trim();
  const xtx_key = process.env.LLM_API_KEY?.trim();
  const xtx_model = process.env.LLM_MODEL?.trim();
  if (!xtx_base || !xtx_key || !xtx_model) xtx_fail(503,xtx_missingMessage);

  const xtx_endpoint = URL.parse(xtx_base.replace(/\/+$/,'') + '/chat/completions');
  const xtx_local = xtx_endpoint?.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(xtx_endpoint.hostname);
  if (!xtx_endpoint || (xtx_endpoint.protocol !== 'https:' && !xtx_local)) {
    xtx_fail(503,'模型服务地址配置无效。');
  }
  return {endpoint:xtx_endpoint,key:xtx_key,model:xtx_model,deepseek:xtx_endpoint.hostname === 'api.deepseek.com'};
}

export async function xtx_complete(xtx_config,xtx_messages,{xtx_maxTokens,xtx_think = false} = {}) {
  const xtx_payload = {
    model:xtx_config.model,
    messages:xtx_messages,
    stream:false,
    max_tokens:xtx_maxTokens
  };
  if (xtx_config.deepseek) {
    xtx_payload.thinking = {type:xtx_think ? 'enabled' : 'disabled'};
    if (xtx_think) xtx_payload.reasoning_effort = 'high';
  }

  const xtx_signal = AbortSignal.timeout(xtx_think ? 55000 : 25000);
  let xtx_response;
  try {
    xtx_response = await fetch(xtx_config.endpoint,{
      method:'POST',
      redirect:'error',
      signal:xtx_signal,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+xtx_config.key},
      body:JSON.stringify(xtx_payload)
    });
  } catch {
    if (xtx_signal.aborted) xtx_fail(504,'模型响应超时，请稍后重试。');
    xtx_fail(502,'暂时无法连接模型服务，请稍后重试。');
  }

  if (!xtx_response.ok) {
    await xtx_response.body?.cancel().catch(() => {});
    if ([401,403].includes(xtx_response.status)) xtx_fail(502,'模型服务鉴权失败，请检查后端密钥。');
    if (xtx_response.status === 402) xtx_fail(502,'模型服务余额不足。');
    if (xtx_response.status === 429) xtx_fail(503,'模型服务正忙，请稍后重试。');
    xtx_fail(502,'模型服务暂时无法生成回复，请稍后重试。');
  }
  const xtx_data = await xtx_response.json().catch(() => null);
  if (xtx_signal.aborted) xtx_fail(504,'模型响应超时，请稍后重试。');
  const xtx_text = xtx_data?.choices?.[0]?.message?.content;
  if (typeof xtx_text !== 'string' || !xtx_text.trim()) xtx_fail(502,'模型未返回正文，请稍后重试。');
  return xtx_text.trim();
}
