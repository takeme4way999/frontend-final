/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import {
  xtx_q,xtx_qa,xtx_api,xtx_num,xtx_delta,xtx_tone,xtx_escape,xtx_icon,xtx_stockLink,xtx_newsLink,xtx_quoteSourceLabel,
  xtx_category,xtx_state,xtx_errorText,xtx_tabs,xtx_pager,xtx_query,xtx_choice,xtx_replaceQuery,xtx_remember,
  xtx_session,xtx_loginLink,xtx_next,xtx_saveToken,xtx_toast
} from './xtx_shared.js';
import {xtx_lineChart} from './xtx_chart.js';

const xtx_empty = (xtx_node,xtx_list,xtx_text) => {
  if (xtx_list.length) return false;
  xtx_state(xtx_node,xtx_text);
  return true;
};
const xtx_label = xtx_value => xtx_escape(xtx_category[xtx_value] ?? xtx_value);
const xtx_e = xtx_escape;
const xtx_showError = (xtx_node,xtx_error) => xtx_state(xtx_node,xtx_errorText(xtx_error),true);
const xtx_tabNode = xtx_label => xtx_q('[data-choice="' + xtx_label + '"]');

function xtx_story(xtx_article) {
  return `<a class="xtx_story" href="${xtx_newsLink(xtx_article.id)}">
    <h3>${xtx_e(xtx_article.title)}</h3><p>${xtx_e(xtx_article.excerpt)}</p>
    <div class="xtx_story_meta"><span class="xtx_tag">${xtx_label(xtx_article.category)}</span><span>${xtx_e(xtx_article.source)}</span>
    <time>${xtx_e(xtx_article.publishedAt?.slice(0,16))}</time></div></a>`;
}
function xtx_stockTable(xtx_node,xtx_items,xtx_remove = false) {
  if (xtx_empty(xtx_node,xtx_items,'暂无证券记录。')) return;
  xtx_node.innerHTML = `<div class="xtx_table_wrap"><table class="xtx_table"><thead><tr>
    <th scope="col">代码</th><th scope="col">证券名称</th><th scope="col">类型</th><th scope="col">收盘价</th>
    <th scope="col">涨跌幅</th><th scope="col">成交量（股）</th><th scope="col">交易日与来源</th>${xtx_remove ? '<th scope="col">操作</th>' : ''}
    </tr></thead><tbody>${xtx_items.map(xtx_item => `<tr>
    <td class="xtx_code">${xtx_e(xtx_item.code)}</td><td><a href="${xtx_stockLink(xtx_item.id)}">${xtx_e(xtx_item.name)}</a></td>
    <td><span class="xtx_tag">${xtx_label(xtx_item.type)}</span></td><td>${xtx_num(xtx_item.close)}</td>
    <td class="${xtx_tone(xtx_item.changePercent)}">${xtx_delta(xtx_item.changePercent,'%')}</td>
    <td>${xtx_num(xtx_item.volume,0)}</td><td>${xtx_e(xtx_item.date ?? '—')}
      ${xtx_item.quoteSource ? `<small class="xtx_quote_source">${xtx_quoteSourceLabel(xtx_item.quoteSource)}</small>` : ''}</td>
    ${xtx_remove ? '<td><button type="button" class="xtx_button" data-remove="' + xtx_e(xtx_item.id) + '">移出</button></td>' : ''}</tr>`).join('')}
    </tbody></table></div>`;
}
const xtx_lists = {
  market:{endpoint:'/securities',filter:'type',key:'证券类型',values:['all','stock','index'],size:8,empty:'暂无证券记录。'},
  news:{endpoint:'/articles',filter:'category',key:'资讯分类',values:['all','market','industry','announcement','flash'],size:6,empty:'暂无该分类资讯。'},
  search:{endpoint:'/search',filter:'type',key:'结果类型',values:['all','securities','articles'],size:8,empty:'没有匹配结果。'}
};

function xtx_searchRow(xtx_item) {
  const xtx_isStock = xtx_item.kind === 'securities';
  return `<a class="xtx_story" href="${xtx_isStock ? xtx_stockLink(xtx_item.id) : xtx_newsLink(xtx_item.id)}">
    <h3>${xtx_e(xtx_item.title)}</h3><p>${xtx_e(xtx_isStock ? xtx_item.code : xtx_item.excerpt)}</p>
    <div class="xtx_story_meta"><span class="xtx_tag">${xtx_label(xtx_item.category)}</span></div></a>`;
}
export async function xtx_listPage(xtx_kind) {
  const xtx_config = xtx_lists[xtx_kind];
  const xtx_results = xtx_q('#xtx_results');
  const xtx_controls = xtx_q('#xtx_pager');
  const xtx_sortNode = xtx_q('#xtx_sort');
  const xtx_searchNode = xtx_q('#xtx_query');
  const xtx_countNode = xtx_q('#xtx_search_count');
  let xtx_filter = xtx_choice(xtx_config.filter,xtx_config.values,'all');
  let xtx_sort = xtx_choice('sort',['code','up','down','volume'],'code');
  let xtx_page = Number(xtx_query.get('page')) || 1;
  if (!Number.isInteger(xtx_page) || xtx_page < 1 || xtx_page > 100000) xtx_page = 1;
  let xtx_request;

  async function xtx_fetch(xtx_sync = false) {
    xtx_request?.abort();
    const xtx_controller = new AbortController();
    xtx_request = xtx_controller;
    const xtx_args = {[xtx_config.filter]:xtx_filter,page:xtx_page};
    if (xtx_sortNode) xtx_args.sort = xtx_sort;
    if (xtx_searchNode) {
      xtx_args.q = xtx_searchNode.value.trim();
      if (!xtx_args.q) return;
    }
    if (xtx_sync) xtx_replaceQuery(xtx_args);
    try {
      const xtx_data = await xtx_api(xtx_config.endpoint,{query:{...xtx_args,size:xtx_config.size},signal:xtx_controller.signal});
      if (xtx_request !== xtx_controller) return;
      if (xtx_data.page > Math.max(1,Math.ceil(xtx_data.total/xtx_data.size))) {
        xtx_page = Math.max(1,Math.ceil(xtx_data.total/xtx_data.size));
        await xtx_fetch(true);
        return;
      }
      if (xtx_countNode) xtx_countNode.textContent = '共 ' + xtx_data.total + ' 条结果';
      if (!xtx_empty(xtx_results,xtx_data.list,xtx_config.empty)) {
        if (xtx_kind === 'market') xtx_stockTable(xtx_results,xtx_data.list);
        else xtx_results.innerHTML = xtx_data.list.map(xtx_kind === 'news' ? xtx_story : xtx_searchRow).join('');
      }
      xtx_pager(xtx_controls,xtx_data,xtx_target => { xtx_page = xtx_target; xtx_fetch(true); });
    } catch (xtx_error) {
      if (xtx_error.name === 'AbortError') return;
      xtx_showError(xtx_results,xtx_error);
      xtx_controls.replaceChildren();
    }
  }
  if (xtx_sortNode) {
    xtx_sortNode.value = xtx_sort;
    xtx_sortNode.addEventListener('change', () => { xtx_sort = xtx_sortNode.value; xtx_page = 1; xtx_fetch(true); });
  }
  if (xtx_searchNode) {
    xtx_searchNode.value = (xtx_query.get('q') || '').trim().slice(0,80);
    xtx_remember(xtx_searchNode.value);
    xtx_searchNode.form.addEventListener('submit',xtx_event => {
      xtx_searchNode.value = xtx_searchNode.value.trim();
      if (!xtx_searchNode.value) xtx_event.preventDefault();
      else {
        xtx_searchNode.form.elements.namedItem('type').value = xtx_filter;
        xtx_remember(xtx_searchNode.value);
      }
    });
  }
  xtx_tabs(xtx_tabNode(xtx_config.key),xtx_filter,xtx_value => { xtx_filter = xtx_value; xtx_page = 1; xtx_fetch(true); });
  await xtx_fetch();
}

function xtx_detailId() {
  const xtx_id = xtx_query.get('id') || '';
  return /^[1-9]\d{0,9}$/.test(xtx_id) ? xtx_id : null;
}
export async function xtx_stockDetail() {
  const xtx_summary = xtx_q('#xtx_quote_summary');
  const xtx_chartPanel = xtx_q('#xtx_detail_chart');
  const xtx_history = xtx_q('#xtx_detail_history');
  const xtx_id = xtx_detailId();
  if (!xtx_id) { xtx_state(xtx_summary,'需要有效的证券编号。',true); return; }
  const xtx_chart = xtx_lineChart(xtx_q('.xtx_chart_area',xtx_chartPanel));
  let xtx_request;
  async function xtx_range(xtx_value) {
    xtx_request?.abort();
    const xtx_controller = new AbortController();
    xtx_request = xtx_controller;
    try {
      const xtx_data = await xtx_api('/securities/' + xtx_id,{query:{range:xtx_value},signal:xtx_controller.signal});
      if (xtx_controller !== xtx_request) return;
      if (!xtx_summary.querySelector('.xtx_quote_card')) {
        xtx_renderQuote(xtx_summary,xtx_data);
        xtx_chartPanel.hidden = false;
        xtx_history.hidden = false;
        document.title = xtx_data.name + ' · 同花顺 Web';
      }
      xtx_chart(xtx_data.history);
      xtx_q('#xtx_history_table').innerHTML = xtx_data.history.length ? `<div class="xtx_table_wrap"><table class="xtx_table">
        <thead><tr>${['交易日','开盘','最高','最低','收盘','成交量（股）','来源'].map(xtx_label => '<th scope="col">'+xtx_label+'</th>').join('')}</tr></thead>
        <tbody>${xtx_data.history.slice().reverse().map(xtx_day => `<tr><td>${xtx_e(xtx_day.date)}</td><td>${xtx_num(xtx_day.open)}</td>
        <td>${xtx_num(xtx_day.high)}</td><td>${xtx_num(xtx_day.low)}</td><td>${xtx_num(xtx_day.close)}</td><td>${xtx_num(xtx_day.volume,0)}</td>
        <td>${xtx_quoteSourceLabel(xtx_day.quoteSource)}</td></tr>`).join('')}</tbody>
        </table></div>` : '<p class="xtx_placeholder">暂无历史行情。</p>';
    } catch (xtx_error) {
      if (xtx_error.name === 'AbortError') return;
      if (xtx_chartPanel.hidden) xtx_showError(xtx_summary,xtx_error);
      else xtx_toast(xtx_errorText(xtx_error));
    }
  }
  xtx_tabs(xtx_tabNode('走势区间'),'20',xtx_range);
  await xtx_range('20');
}

function xtx_renderQuote(xtx_node,xtx_data) {
  xtx_node.innerHTML = `<section class="xtx_panel xtx_quote_card"><div class="xtx_quote_header">
    <div><span class="xtx_tag">${xtx_label(xtx_data.type)}</span> <span class="xtx_code">${xtx_e(xtx_data.code)}</span>
    <h1>${xtx_e(xtx_data.name)}</h1><p>${xtx_e(xtx_data.date || '暂无交易日')} ${xtx_quoteSourceLabel(xtx_data.quoteSource)}</p></div>
    <button type="button" class="xtx_button" id="xtx_watch_toggle" disabled>加入自选</button></div>
    <div class="xtx_quote_price ${xtx_tone(xtx_data.changePercent)}"><strong>${xtx_num(xtx_data.close)}</strong>
      <strong>${xtx_delta(xtx_data.change)}　${xtx_delta(xtx_data.changePercent,'%')}</strong></div>
    <dl class="xtx_quote_stats">${[['开盘',xtx_data.open],['最高',xtx_data.high],['最低',xtx_data.low],['成交量',xtx_data.volume]].map(([xtx_key,xtx_value]) =>
      '<div><dt>' + (xtx_key === '成交量' ? '成交量（股）' : xtx_key) + '</dt><dd>' + xtx_num(xtx_value,xtx_key === '成交量' ? 0 : 2) + '</dd></div>').join('')}</dl></section>`;
  const xtx_button = xtx_q('#xtx_watch_toggle');
  let xtx_user;
  let xtx_has = false;
  async function xtx_sync() {
    xtx_user = await xtx_session();
    if (xtx_user) {
      const xtx_dataList = await xtx_api('/me/watchlist');
      xtx_has = xtx_dataList.list.some(xtx_item => xtx_item.id === xtx_data.id);
    }
    xtx_button.textContent = xtx_has ? '移出自选' : '加入自选';
    xtx_button.disabled = false;
  }
  xtx_sync().catch(xtx_error => {
    if (xtx_error.status === 401) { xtx_saveToken(null); xtx_user = null; xtx_button.disabled = false; }
    else { xtx_button.textContent = '自选暂不可用'; xtx_toast(xtx_errorText(xtx_error)); }
  });
  xtx_button.addEventListener('click',async () => {
    if (!xtx_user) { location.assign(xtx_loginLink()); return; }
    xtx_button.disabled = true;
    try {
      if (xtx_has) await xtx_api('/me/watchlist/' + xtx_data.id,{method:'DELETE'});
      else await xtx_api('/me/watchlist',{method:'POST',body:{securityId:xtx_data.id}});
      xtx_has = !xtx_has;
      xtx_button.textContent = xtx_has ? '移出自选' : '加入自选';
      xtx_toast(xtx_has ? '已加入自选' : '已移出自选');
    } catch (xtx_error) {
      if (xtx_error.status === 401) { xtx_saveToken(null); location.assign(xtx_loginLink()); }
      else xtx_toast(xtx_errorText(xtx_error));
    } finally { xtx_button.disabled = false; }
  });
}

export async function xtx_newsDetail() {
  const xtx_node = xtx_q('#xtx_article');
  const xtx_id = xtx_detailId();
  if (!xtx_id) { xtx_state(xtx_node,'需要有效的资讯编号。',true); return; }
  try {
    const xtx_item = await xtx_api('/articles/' + xtx_id);
    document.title = xtx_item.title + ' · 同花顺 Web';
    xtx_node.innerHTML = `<span class="xtx_tag">${xtx_label(xtx_item.category)}</span><h1>${xtx_e(xtx_item.title)}</h1>
      <div class="xtx_story_meta"><span>${xtx_e(xtx_item.source)}</span><time>${xtx_e(xtx_item.publishedAt)}</time><span>课程模拟资讯</span></div>
      <div class="xtx_article_body">${xtx_item.body.split(/\r?\n/).filter(xtx_p => xtx_p.trim()).map(xtx_p => '<p>' + xtx_e(xtx_p) + '</p>').join('')}</div>
      <section class="xtx_summary_card"><h2 class="xtx_sr">AI 摘要</h2><button type="button" id="xtx_summarize" class="xtx_button">${xtx_icon('layers')} 生成 AI 摘要</button><p id="xtx_summary_result" role="status" hidden></p></section>`;
    const xtx_button = xtx_q('#xtx_summarize');
    const xtx_result = xtx_q('#xtx_summary_result');
    xtx_button.addEventListener('click',async () => {
      xtx_button.disabled = true;
      xtx_result.hidden = false;
      xtx_result.textContent = '正在生成摘要…';
      try {
        if (!await xtx_session()) { location.assign(xtx_loginLink()); return; }
        const xtx_response = await xtx_api('/articles/' + xtx_id + '/summary',{method:'POST'});
        xtx_result.textContent = xtx_response.summary + '\n模型：' + xtx_response.model;
      } catch (xtx_error) {
        if (xtx_error.status === 401) { xtx_saveToken(null); location.assign(xtx_loginLink()); return; }
        xtx_result.textContent = xtx_errorText(xtx_error) + '。可在稍后重试。';
      } finally { xtx_button.disabled = false; }
    });
  } catch (xtx_error) { xtx_showError(xtx_node,xtx_error); }
}

export function xtx_authPage(xtx_kind) {
  const xtx_form = xtx_q('#xtx_auth_form');
  const xtx_status = xtx_q('.xtx_form_status',xtx_form);
  const xtx_button = xtx_q('button[type="submit"]',xtx_form);
  const xtx_nextValue = xtx_query.get('next');
  const xtx_join = xtx_kind === 'register';
  const xtx_switch = xtx_q('.xtx_auth_footer a');
  if (xtx_nextValue) xtx_switch.href += '?next=' + encodeURIComponent(xtx_next(xtx_nextValue));
  if (!xtx_join && xtx_query.get('registered') === '1') xtx_status.textContent = '注册成功，请登录。';

  for (const xtx_toggle of xtx_qa('.xtx_password_toggle',xtx_form)) {
    const xtx_input = document.getElementById(xtx_toggle.getAttribute('aria-controls'));
    const xtx_label = xtx_input.labels[0].textContent;
    xtx_toggle.addEventListener('click',() => {
      const xtx_show = xtx_input.type === 'password';
      xtx_input.type = xtx_show ? 'text' : 'password';
      const xtx_action = xtx_show ? '隐藏' : '显示';
      xtx_toggle.textContent = xtx_action;
      xtx_toggle.setAttribute('aria-label',xtx_action + xtx_label);
    });
  }

  xtx_form.addEventListener('submit',async xtx_event => {
    xtx_event.preventDefault();
    const xtx_formData = new FormData(xtx_form);
    const xtx_name = String(xtx_formData.get('username')).trim();
    const xtx_pass = String(xtx_formData.get('password'));
    if (!/^[\p{Script=Han}a-zA-Z0-9_]{3,24}$/u.test(xtx_name)) { xtx_status.textContent = '请输入有效的 3–24 位用户名。'; return; }
    if (xtx_pass.length < 8 || xtx_pass.length > 72 || !/[A-Za-z]/.test(xtx_pass) || !/\d/.test(xtx_pass)) {
      xtx_status.textContent = '密码须为 8–72 位，包含英文字母和数字。'; return;
    }
    if (xtx_join && xtx_formData.get('confirmPassword') !== xtx_pass) { xtx_status.textContent = '两次输入的密码不一致。'; return; }
    xtx_button.disabled = true;
    xtx_status.textContent = '正在提交…';
    try {
      const xtx_result = await xtx_api('/auth/' + xtx_kind,{method:'POST',body:{username:xtx_name,password:xtx_pass}});
      if (xtx_join) {
        const xtx_url = new URL('/xtx_login.html',location.origin);
        xtx_url.searchParams.set('registered','1');
        if (xtx_nextValue) xtx_url.searchParams.set('next',xtx_next(xtx_nextValue));
        location.assign(xtx_url);
      } else {
        xtx_saveToken(xtx_result.token);
        location.assign(xtx_next(xtx_nextValue));
      }
    } catch (xtx_error) { xtx_status.textContent = xtx_errorText(xtx_error); }
    finally { xtx_button.disabled = false; }
  });
}

export async function xtx_profile() {
  const xtx_account = xtx_q('#xtx_account');
  const xtx_results = xtx_q('#xtx_results');
  function xtx_redirect() { xtx_saveToken(null); location.replace(xtx_loginLink()); }
  try {
    const xtx_user = await xtx_session();
    if (!xtx_user) { xtx_redirect(); return; }
    xtx_account.innerHTML = `<h2>${xtx_e(xtx_user.username)}</h2><p>${xtx_user.role === 'admin' ? '管理员' : '普通用户'}　·　注册时间 ${xtx_e(xtx_user.createdAt)}</p>
    <button type="button" class="xtx_button" id="xtx_logout">退出登录</button>`;
    xtx_q('#xtx_logout').addEventListener('click',async xtx_event => {
      const xtx_button = xtx_event.currentTarget;
      xtx_button.disabled = true;
      try { await xtx_api('/auth/logout',{method:'POST'}); xtx_saveToken(null); location.assign('/index.html'); }
      catch (xtx_error) {
        if (xtx_error.status === 401) xtx_redirect();
        else { xtx_toast(xtx_errorText(xtx_error)); xtx_button.disabled = false; }
      }
    });
    const xtx_loadWatch = async () => {
      const {list:xtx_list} = await xtx_api('/me/watchlist');
      if (xtx_empty(xtx_results,xtx_list,'自选清单为空，可从证券详情添加。')) return;
      xtx_stockTable(xtx_results,xtx_list,true);
      for (const xtx_button of xtx_qa('[data-remove]',xtx_results)) xtx_button.addEventListener('click',async () => {
        xtx_button.disabled = true;
        try {
          await xtx_api('/me/watchlist/' + encodeURIComponent(xtx_button.dataset.remove),{method:'DELETE'});
          xtx_toast('已移出自选');
          await xtx_loadWatch();
        } catch (xtx_error) {
          if (xtx_error.status === 401) xtx_redirect();
          else xtx_toast(xtx_errorText(xtx_error));
        } finally { xtx_button.disabled = false; }
      });
    };
    await xtx_loadWatch();
  } catch (xtx_error) {
    if (xtx_error.status === 401) xtx_redirect();
    else xtx_showError(xtx_results,xtx_error);
  }
}
