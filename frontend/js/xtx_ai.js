/* 时间：2026-12-10 | 大模型：Codex（GPT-6） */
import { xtx_api, xtx_errorText, xtx_q, xtx_qa, xtx_query, xtx_saveToken } from './xtx_shared.js';

const xtx_panel = xtx_q('#xtx_ai_panel');
const xtx_launch = xtx_q('#xtx_ai_open');
const xtx_form = xtx_q('#xtx_ai_form');
const xtx_input = xtx_q('#xtx_ai_question');
const xtx_send = xtx_q('.xtx_ai-send',xtx_form);
const xtx_status = xtx_q('#xtx_ai_status');
const xtx_login = xtx_q('.xtx_ai-login',xtx_form);
const xtx_log = xtx_q('#xtx_ai_log');
const xtx_body = xtx_q('.xtx_ai-body',xtx_panel);
const xtx_prompts = xtx_qa('.xtx_ai-prompt',xtx_panel);
const xtx_history = [];
let xtx_waiting = false;

function xtx_setStatus(xtx_text, xtx_error = false) {
  xtx_status.textContent = xtx_text;
  xtx_status.classList.toggle('xtx_error',xtx_error);
}

function xtx_updateSend() {
  xtx_send.disabled = xtx_waiting || !xtx_input.value.trim();
}

function xtx_appendMessage(xtx_role, xtx_content) {
  const xtx_message = document.createElement('li');
  xtx_message.className = xtx_role === 'user' ? 'xtx_ai-message xtx_ai-message_user' : 'xtx_ai-message';
  const xtx_author = document.createElement('strong');
  xtx_author.textContent = xtx_role === 'user' ? '你' : '问财';
  const xtx_text = document.createElement('p');
  xtx_text.textContent = xtx_content;
  xtx_message.append(xtx_author,xtx_text);
  xtx_log.append(xtx_message);
  xtx_body.scrollTop = xtx_body.scrollHeight;
  return xtx_message;
}

function xtx_open() {
  if (xtx_panel.open) return;
  xtx_panel.showModal();
  xtx_launch.setAttribute('aria-expanded','true');
  if (matchMedia('(min-width: 651px)').matches) xtx_input.focus();
}

xtx_launch.addEventListener('click',xtx_open);
xtx_q('.xtx_ai-close',xtx_panel).addEventListener('click',() => xtx_panel.close());
xtx_panel.addEventListener('close',() => {
  xtx_launch.setAttribute('aria-expanded','false');
  xtx_launch.focus();
});
for (const xtx_prompt of xtx_prompts) {
  xtx_prompt.addEventListener('click',() => {
    xtx_login.hidden = true;
    xtx_input.value = xtx_prompt.textContent.trim();
    xtx_updateSend();
    xtx_input.focus();
  });
}
xtx_input.addEventListener('input',xtx_updateSend);
xtx_input.addEventListener('keydown',xtx_event => {
  if (xtx_event.key !== 'Enter' || xtx_event.shiftKey || xtx_event.isComposing) return;
  xtx_event.preventDefault();
  if (!xtx_send.disabled) xtx_form.requestSubmit();
});

xtx_form.addEventListener('submit',async xtx_event => {
  xtx_event.preventDefault();
  const xtx_question = xtx_input.value.trim();
  if (xtx_waiting || !xtx_question) return;
  xtx_waiting = true;
  xtx_input.readOnly = true;
  xtx_login.hidden = true;
  for (const xtx_prompt of xtx_prompts) xtx_prompt.disabled = true;
  xtx_updateSend();
  xtx_setStatus('正在生成回复…');
  const xtx_pending = xtx_appendMessage('user',xtx_question);

  try {
    const xtx_result = await xtx_api('/ai/chat',{
      method:'POST',
      body:{message:xtx_question,history:xtx_history.slice(-8)},
      signal:AbortSignal.timeout(65000)
    });
    if (typeof xtx_result?.reply !== 'string' || !xtx_result.reply.trim()) {
      throw new Error('Empty assistant response');
    }
    const xtx_reply = xtx_result.reply.trim();
    xtx_history.push({role:'user',content:xtx_question},{role:'assistant',content:xtx_reply});
    if (xtx_history.length > 8) xtx_history.splice(0,xtx_history.length - 8);
    xtx_appendMessage('assistant',xtx_reply);
    xtx_input.value = '';
    xtx_setStatus('');
  } catch (xtx_error) {
    xtx_pending.remove();
    if (xtx_error.status === 404) {
      xtx_setStatus('问答接口暂不可用，问题已保留。',true);
    } else if (xtx_error.status === 401) {
      xtx_saveToken(null);
      xtx_login.hidden = false;
      xtx_setStatus('请登录后提问。',true);
    } else {
      xtx_setStatus(xtx_error.name === 'TimeoutError' ? '请求超时，请稍后重试。' : xtx_errorText(xtx_error),true);
    }
  } finally {
    xtx_waiting = false;
    xtx_input.readOnly = false;
    for (const xtx_prompt of xtx_prompts) xtx_prompt.disabled = false;
    xtx_updateSend();
  }
});

xtx_updateSend();
if (xtx_query.get('xtx_ai') === '1') xtx_open();
