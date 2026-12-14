/* 时间：2026-12-10 | 大模型：Codex（GPT-6） */
import {
  xtx_api, xtx_category, xtx_delta, xtx_errorText, xtx_escape, xtx_newsLink,
  xtx_num, xtx_q, xtx_qa, xtx_quoteSourceLabel, xtx_state, xtx_stockLink, xtx_tabs, xtx_tone
} from './xtx_shared.js';
import {xtx_lineChart} from './xtx_chart.js';

function xtx_newsCard(xtx_item) {
  const xtx_categoryName = xtx_category[xtx_item.category] || '';
  return `<a class="xtx_news-item" href="${xtx_newsLink(xtx_item.id)}">
    <div class="xtx_news-text">
      <h3>${xtx_escape(xtx_item.title)}</h3>
      <p>${xtx_escape(xtx_item.excerpt)}</p>
      <p class="xtx_news_meta">${xtx_escape(xtx_categoryName)} · ${xtx_escape(xtx_item.source)} ·
        <time>${xtx_escape(xtx_item.publishedAt.slice(0,16))}</time>
      </p>
    </div>
  </a>`;
}

function xtx_newsColumns(xtx_items) {
  const xtx_midpoint = Math.ceil(xtx_items.length / 2);
  const xtx_left = xtx_items.slice(0,xtx_midpoint).map(xtx_newsCard).join('');
  const xtx_right = xtx_items.slice(xtx_midpoint).map(xtx_newsCard).join('');
  return '<div class="xtx_col">' + xtx_left + '</div><div class="xtx_col">' + xtx_right + '</div>';
}

function xtx_flashItem(xtx_item) {
  return `<li class="xtx_flash-item">
    <time>${xtx_escape(xtx_item.publishedAt.slice(11,16))}</time>
    <h3><a href="${xtx_newsLink(xtx_item.id)}">${xtx_escape(xtx_item.title)}</a></h3>
    <p>${xtx_escape(xtx_item.excerpt)}</p>
  </li>`;
}

function xtx_rankItem(xtx_item) {
  return `<li class="xtx_rank-entry">
    <a href="${xtx_stockLink(xtx_item.id)}">${xtx_escape(xtx_item.name)}</a>
    <small>${xtx_escape(xtx_item.code)}</small>
    <strong class="${xtx_tone(xtx_item.changePercent)}">${xtx_delta(xtx_item.changePercent,'%')}</strong>
  </li>`;
}

function xtx_listMessage(xtx_node, xtx_message, xtx_error = false) {
  const xtx_item = document.createElement('li');
  xtx_item.className = xtx_error ? 'xtx_placeholder xtx_error' : 'xtx_placeholder';
  xtx_item.textContent = xtx_message;
  xtx_node.replaceChildren(xtx_item);
}

function xtx_loadArticles(xtx_node, xtx_size, xtx_render, xtx_message) {
  const xtx_isList = xtx_node.matches('ul, ol');
  const xtx_showMessage = xtx_isList ? xtx_listMessage : xtx_state;
  let xtx_request;
  return async xtx_categoryName => {
    xtx_request?.abort();
    const xtx_controller = new AbortController();
    xtx_request = xtx_controller;
    try {
      const {list:xtx_items} = await xtx_api('/articles',{
        query:{category:xtx_categoryName,size:xtx_size}, signal:xtx_controller.signal
      });
      if (xtx_request !== xtx_controller) return;
      if (xtx_items.length) xtx_node.innerHTML = xtx_render(xtx_items);
      else xtx_showMessage(xtx_node,xtx_message);
    } catch (xtx_error) {
      if (xtx_request === xtx_controller && xtx_error.name !== 'AbortError') {
        xtx_showMessage(xtx_node,xtx_errorText(xtx_error),true);
      }
    }
  };
}

async function xtx_loadRank(xtx_node) {
  try {
    const {list:xtx_items} = await xtx_api('/securities',{query:{type:'stock',sort:'up',size:5}});
    if (xtx_items.length) xtx_node.innerHTML = xtx_items.map(xtx_rankItem).join('');
    else xtx_listMessage(xtx_node,'暂无涨幅数据。');
  } catch (xtx_error) {
    xtx_listMessage(xtx_node,xtx_errorText(xtx_error),true);
  }
}

async function xtx_loadIndices() {
  const xtx_indices = xtx_q('#xtx_indices');
  const xtx_label = xtx_q('#xtx_chart_label');
  const xtx_meta = xtx_q('#xtx_chart_meta');
  const xtx_date = xtx_q('#xtx_trading_date');
  const xtx_detail = xtx_q('#xtx_index_detail');
  const xtx_breadth = xtx_q('#xtx_breadth');
  const xtx_chartArea = xtx_q('.xtx_chart_area');
  const xtx_chart = xtx_lineChart(xtx_chartArea);
  let xtx_selected;
  let xtx_historyRequest;
  let xtx_breadthData;
  let xtx_range = '20';

  async function xtx_renderIndex() {
    if (!xtx_selected) return;
    xtx_historyRequest?.abort();
    const xtx_controller = new AbortController();
    xtx_historyRequest = xtx_controller;
    for (const xtx_button of xtx_qa('button',xtx_indices)) {
      xtx_button.setAttribute('aria-pressed',String(Number(xtx_button.dataset.id) === xtx_selected.id));
    }
    xtx_label.textContent = xtx_selected.name;
    xtx_date.textContent = xtx_selected.date ? [xtx_selected.date + ' 收盘',xtx_quoteSourceLabel(xtx_selected.quoteSource)].filter(Boolean).join(' · ') : '暂无交易日';
    xtx_meta.innerHTML = `收盘 <b>${xtx_num(xtx_selected.close)}</b>
      <span class="${xtx_tone(xtx_selected.changePercent)}">${xtx_delta(xtx_selected.changePercent,'%')}</span>
      　最高 <b>${xtx_num(xtx_selected.high)}</b>　最低 <b>${xtx_num(xtx_selected.low)}</b>`;
    xtx_detail.href = xtx_stockLink(xtx_selected.id);
    xtx_detail.hidden = false;
    xtx_breadth.hidden = false;
    xtx_breadth.innerHTML = `<p>指数成交量（股）<strong class="xtx_big">${xtx_num(xtx_selected.volume,0)}</strong></p>
      <p>A 股样本 · ${xtx_num(xtx_breadthData.sampled,0)} 只
        <span class="xtx_breadth-counts">
          <span class="xtx_positive">涨 ${xtx_num(xtx_breadthData.rising,0)}</span>
          <span class="xtx_negative">跌 ${xtx_num(xtx_breadthData.falling,0)}</span>
          <span>平 ${xtx_num(xtx_breadthData.flat,0)}</span>
        </span>
      </p>`;
    xtx_chartArea.setAttribute('aria-busy','true');
    try {
      const xtx_history = xtx_range === '20' ? xtx_selected.history :
        (await xtx_api('/securities/' + xtx_selected.id,{
          query:{range:xtx_range},signal:xtx_controller.signal
        })).history;
      if (xtx_historyRequest === xtx_controller) xtx_chart(xtx_history);
    } catch (xtx_error) {
      if (xtx_historyRequest !== xtx_controller || xtx_error.name === 'AbortError') return;
      xtx_chart([]);
      xtx_meta.textContent = xtx_errorText(xtx_error);
    } finally {
      if (xtx_historyRequest === xtx_controller) xtx_chartArea.removeAttribute('aria-busy');
    }
  }

  xtx_tabs(xtx_q('[data-choice="走势区间"]'),xtx_range,xtx_value => {
    xtx_range = xtx_value;
    xtx_renderIndex();
  });
  try {
    const xtx_data = await xtx_api('/market/overview');
    xtx_breadthData = xtx_data.breadth;
    if (!xtx_data.indices.length) {
      xtx_date.textContent = '暂无交易日';
      xtx_state(xtx_indices,'暂无主要指数。');
      xtx_chart([]);
      return;
    }
    xtx_indices.innerHTML = xtx_data.indices.map(xtx_index => `<button type="button" class="xtx_idx"
      data-id="${xtx_escape(xtx_index.id)}" aria-pressed="false">
      ${xtx_escape(xtx_index.name)}<span class="xtx_pct ${xtx_tone(xtx_index.changePercent)}">${xtx_delta(xtx_index.changePercent,'%')}</span>
    </button>`).join('');
    for (const [xtx_position,xtx_button] of xtx_qa('button',xtx_indices).entries()) {
      xtx_button.addEventListener('click',() => {
        xtx_selected = xtx_data.indices[xtx_position];
        xtx_renderIndex();
      });
    }
    xtx_selected = xtx_data.indices[0];
    await xtx_renderIndex();
  } catch (xtx_error) {
    xtx_date.textContent = '交易日暂不可用';
    xtx_state(xtx_indices,xtx_errorText(xtx_error),true);
    xtx_chart([]);
  }
}

export async function xtx_home() {
  const xtx_pickArticles = xtx_loadArticles(xtx_q('#xtx_home_articles'),8,xtx_newsColumns,'暂无该分类资讯。');
  const xtx_pickFlash = xtx_loadArticles(xtx_q('#xtx_flash'),5,xtx_items => xtx_items.map(xtx_flashItem).join(''),'暂无该分类快讯。');
  xtx_tabs(xtx_q('[data-choice="资讯分类"]'),'editorial',xtx_pickArticles);
  xtx_tabs(xtx_q('[data-choice="快讯分类"]'),'flash',xtx_pickFlash);
  await Promise.all([xtx_loadIndices(),xtx_pickArticles('editorial'),xtx_pickFlash('flash'),xtx_loadRank(xtx_q('#xtx_rank'))]);
}
