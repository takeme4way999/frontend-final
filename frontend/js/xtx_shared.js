/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
export const xtx_q = (xtx_selector, xtx_scope = document) => xtx_scope.querySelector(xtx_selector);
export const xtx_qa = (xtx_selector, xtx_scope = document) => [...xtx_scope.querySelectorAll(xtx_selector)];
export const xtx_category = {market:'市场',industry:'行业',announcement:'公告',flash:'快讯',stock:'A 股',index:'指数'};
export const xtx_query = new URLSearchParams(location.search);
export const xtx_num = (xtx_value, xtx_digits = 2) => xtx_value == null ? '—' : new Intl.NumberFormat('zh-CN',{minimumFractionDigits:xtx_digits,maximumFractionDigits:xtx_digits}).format(xtx_value);
export const xtx_delta = (xtx_value, xtx_suffix = '') => xtx_value == null ? '—' : (xtx_value > 0 ? '+' : '') + xtx_num(xtx_value) + xtx_suffix;
export const xtx_tone = xtx_value => xtx_value > 0 ? 'xtx_positive' : xtx_value < 0 ? 'xtx_negative' : 'xtx_muted';
const xtx_quoteSources = {sample:'教学模拟',eastmoney:'东方财富盘后快照',manual:'后台录入'};
export const xtx_quoteSourceLabel = xtx_source => xtx_quoteSources[xtx_source] || '';
export const xtx_escape = xtx_value => String(xtx_value ?? '').replace(/[&<>"']/g,xtx_char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[xtx_char]);
export const xtx_icon = xtx_name => '<svg class="xtx_icon" aria-hidden="true"><use href="/images/xtx_icons.svg#xtx_' + xtx_name + '"></use></svg>';
export const xtx_stockLink = xtx_id => '/xtx_stock_detail.html?id=' + encodeURIComponent(xtx_id);
export const xtx_newsLink = xtx_id => '/xtx_news_detail.html?id=' + encodeURIComponent(xtx_id);
const xtx_tokenKey = 'xtx_session';
const xtx_searchKey = 'xtx_search_history';

function xtx_load(xtx_key) {
  try { return localStorage.getItem(xtx_key); } catch { return null; }
}
function xtx_store(xtx_key, xtx_value) {
  try {
    if (xtx_value === null) localStorage.removeItem(xtx_key);
    else localStorage.setItem(xtx_key,xtx_value);
  } catch (xtx_error) { console.error('[xtx] 本地存储不可用',xtx_error.message); }
}
let xtx_token = xtx_load(xtx_tokenKey);
let xtx_sessionRequest;

export function xtx_saveToken(xtx_value) {
  xtx_token = xtx_value;
  xtx_sessionRequest = undefined;
  xtx_store(xtx_tokenKey,xtx_value);
}

export async function xtx_api(xtx_path, {method:xtx_method='GET',body:xtx_body,query:xtx_params,signal:xtx_signal} = {}) {
  const xtx_url = new URL('/api' + xtx_path,location.origin);
  for (const [xtx_key,xtx_value] of Object.entries(xtx_params || {})) xtx_url.searchParams.set(xtx_key,xtx_value);
  const xtx_headers = {};
  if (xtx_token) xtx_headers.Authorization = 'Bearer ' + xtx_token;
  if (xtx_body !== undefined) xtx_headers['Content-Type'] = 'application/json';
  try {
    const xtx_response = await fetch(xtx_url,{
      method:xtx_method,headers:xtx_headers,body:xtx_body === undefined ? undefined : JSON.stringify(xtx_body),signal:xtx_signal
    });
    const xtx_result = await xtx_response.json();
    if (!xtx_response.ok || xtx_result.code !== 0) {
      throw Object.assign(new Error(xtx_result.msg || '服务请求失败'),{status:xtx_response.status});
    }
    const xtx_safeLog = xtx_result.data?.token ? {...xtx_result,data:{...xtx_result.data,token:'已隐藏'}} : xtx_result;
    console.log('[xtx]',xtx_method,xtx_url.pathname,xtx_safeLog);
    return xtx_result.data;
  } catch (xtx_error) {
    if (xtx_error.name !== 'AbortError') console.error('[xtx]',xtx_method,xtx_url.pathname,xtx_error.message);
    throw xtx_error;
  }
}
export function xtx_session() {
  if (!xtx_token) return Promise.resolve(null);
  xtx_sessionRequest ??= xtx_api('/auth/session').catch(xtx_error => {
    if (xtx_error.status !== 401) {
      xtx_sessionRequest = undefined;
      throw xtx_error;
    }
    xtx_saveToken(null);
    return null;
  });
  return xtx_sessionRequest;
}
export const xtx_loginLink = () => '/xtx_login.html?next=' + encodeURIComponent(location.pathname + location.search + location.hash);
export function xtx_next(xtx_target) {
  if (typeof xtx_target === 'string' && /^\/(?:index|xtx_[a-z_]+)\.html(?:[?#].*)?$/.test(xtx_target)) return xtx_target;
  return '/xtx_profile.html';
}
export function xtx_errorText(xtx_error) {
  return xtx_error.status ? xtx_error.message : '连接服务失败，请稍后重试。';
}
export function xtx_state(xtx_node, xtx_message, xtx_error = false) {
  const xtx_p = document.createElement('p');
  xtx_p.className = 'xtx_placeholder' + (xtx_error ? ' xtx_error' : '');
  xtx_p.textContent = xtx_message;
  xtx_node.replaceChildren(xtx_p);
}
export function xtx_toast(xtx_message) {
  const xtx_node = document.createElement('div');
  xtx_node.className = 'xtx_toast';
  xtx_node.textContent = xtx_message;
  xtx_q('.xtx_toast_space').replaceChildren(xtx_node);
  setTimeout(() => xtx_node.remove(),2800);
}
export function xtx_tabs(xtx_node,xtx_selected,xtx_change) {
  const xtx_buttons = xtx_qa('button',xtx_node);
  function xtx_select(xtx_value) {
    for (const xtx_button of xtx_buttons) xtx_button.setAttribute('aria-pressed',String(xtx_button.dataset.value === xtx_value));
  }
  xtx_select(xtx_selected);
  for (const xtx_button of xtx_buttons) xtx_button.addEventListener('click', () => {
    if (xtx_button.getAttribute('aria-pressed') === 'true') return;
    xtx_select(xtx_button.dataset.value);
    xtx_change(xtx_button.dataset.value);
  });
  return xtx_select;
}
export function xtx_pager(xtx_node,xtx_data,xtx_change) {
  const {page:xtx_page,size:xtx_size,total:xtx_total} = xtx_data;
  const xtx_final = Math.max(1,Math.ceil(xtx_total/xtx_size));
  xtx_node.innerHTML = '<nav class="xtx_pagination" aria-label="分页"><span>共 ' + xtx_total + ' 条 · 第 ' + xtx_page + ' / ' + xtx_final + ' 页</span>' +
    '<button type="button" class="xtx_button" data-step="-1">上一页</button><button type="button" class="xtx_button" data-step="1">下一页</button></nav>';
  for (const xtx_button of xtx_qa('button',xtx_node)) {
    const xtx_target = Number(xtx_button.dataset.step) + xtx_page;
    xtx_button.disabled = xtx_target < 1 || xtx_target > xtx_final;
    xtx_button.addEventListener('click', () => xtx_change(xtx_target));
  }
}
export function xtx_choice(xtx_key,xtx_values,xtx_default) {
  const xtx_value = xtx_query.get(xtx_key);
  return xtx_values.includes(xtx_value) ? xtx_value : xtx_default;
}
export function xtx_replaceQuery(xtx_params) {
  const xtx_url = new URL(location.href);
  for (const [xtx_key,xtx_value] of Object.entries(xtx_params)) xtx_url.searchParams.set(xtx_key,xtx_value);
  history.replaceState(null,'',xtx_url);
}
export function xtx_remember(xtx_value) {
  const xtx_term = xtx_value.trim();
  if (!xtx_term) return;
  xtx_store(xtx_searchKey,JSON.stringify([xtx_term,...xtx_readHistory().filter(xtx_item => xtx_item !== xtx_term)].slice(0,6)));
}
function xtx_readHistory() {
  try {
    const xtx_saved = JSON.parse(xtx_load(xtx_searchKey));
    return Array.isArray(xtx_saved) ? xtx_saved.filter(xtx_item => typeof xtx_item === 'string').slice(0,6) : [];
  } catch { return []; }
}
export function xtx_shell() {
  const xtx_search = xtx_q('.xtx_global_search input');
  const xtx_history = xtx_q('.xtx_search_history');
  const xtx_searchForm = xtx_search.form;
  xtx_search.addEventListener('focus', () => {
    const xtx_saved = xtx_readHistory();
    if (!xtx_saved.length) return;
    xtx_history.innerHTML = '<small>最近搜索</small>' + xtx_saved.map(xtx_term =>
      '<a href="/xtx_search.html?q=' + encodeURIComponent(xtx_term) + '">' + xtx_escape(xtx_term) + '</a>').join('');
    xtx_history.hidden = false;
  });
  xtx_searchForm.addEventListener('submit',xtx_event => {
    const xtx_trimmed = xtx_search.value.trim();
    xtx_search.value = xtx_trimmed;
    if (!xtx_trimmed) xtx_event.preventDefault();
    else xtx_remember(xtx_trimmed);
  });
  document.addEventListener('focusin',xtx_event => {
    if (!xtx_q('.xtx_search_wrap').contains(xtx_event.target)) xtx_history.hidden = true;
  });
  document.addEventListener('pointerdown',xtx_event => {
    if (!xtx_q('.xtx_search_wrap').contains(xtx_event.target)) xtx_history.hidden = true;
  });
  document.addEventListener('keydown',xtx_event => {
    if (xtx_event.key === 'Escape') xtx_history.hidden = true;
    if (xtx_event.key === '/' && !xtx_event.ctrlKey && !xtx_event.metaKey &&
        !xtx_event.target.closest('input,textarea,select,button,[contenteditable]') && !xtx_q('dialog[open]')) {
      xtx_event.preventDefault();
      xtx_search.focus();
    }
  });
  const xtx_back = xtx_q('.xtx_back_top');
  const xtx_scroll = () => { xtx_back.hidden = scrollY < 270; };
  window.addEventListener('scroll',xtx_scroll,{passive:true});
  xtx_scroll();
  xtx_back.addEventListener('click', () => scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));
  xtx_session().then(xtx_user => {
    if (!xtx_user) return;
    const xtx_link = xtx_q('.xtx_top_login');
    xtx_link.href = '/xtx_profile.html';
    xtx_q('span',xtx_link).textContent = xtx_user.username;
  }).catch(() => {});
}
