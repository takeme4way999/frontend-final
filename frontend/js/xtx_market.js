/* 时间：2026-12-10 | 大模型：Codex（GPT-6） */
import {xtx_q,xtx_qa,xtx_api,xtx_num,xtx_delta,xtx_escape,xtx_tone,xtx_quoteSourceLabel,xtx_stockLink,xtx_tabs,xtx_state,xtx_errorText} from './xtx_shared.js';
import {xtx_lineChart} from './xtx_chart.js';
import {xtx_listPage} from './xtx_pages.js';

function xtx_renderBreadth(xtx_counts) {
  const xtx_target = xtx_q('#xtx_market_breadth');
  const xtx_groups = [
    {label:'上涨',count:xtx_counts.rising,tone:'xtx_positive'},
    {label:'平盘',count:xtx_counts.flat,tone:'xtx_muted'},
    {label:'下跌',count:xtx_counts.falling,tone:'xtx_negative'}
  ];
  const xtx_total = xtx_groups.reduce((xtx_sum,xtx_group) => xtx_sum + xtx_group.count,0);
  if (!xtx_total) {
    xtx_state(xtx_target,'暂无可比较的样本行情。');
    return;
  }
  const xtx_share = xtx_num(xtx_counts.rising/xtx_total*100,0);
  xtx_target.innerHTML = `
    <div class="xtx_market_share"><strong>${xtx_share}%</strong><span>样本上涨占比</span></div>
    <div class="xtx_market_distribution" aria-hidden="true">
      ${xtx_groups.map(({tone:xtx_color}) => `<span class="${xtx_color}"></span>`).join('')}
    </div>
    <dl class="xtx_market_counts">
      ${xtx_groups.map(({label:xtx_label,count:xtx_count,tone:xtx_color}) => `<div><dt>${xtx_label}</dt><dd class="${xtx_color}">${xtx_num(xtx_count,0)}<span> 只</span></dd></div>`).join('')}
    </dl>
    <p class="xtx_market_method">统计 ${xtx_num(xtx_total,0)} 只样本股较前次收盘的涨跌</p>`;
  xtx_qa('.xtx_market_distribution > span',xtx_target).forEach((xtx_segment,xtx_position) => {
    xtx_segment.style.flexGrow = xtx_groups[xtx_position].count;
  });
}

function xtx_renderIndices(xtx_indices) {
  if (!xtx_indices.length) return;
  const xtx_select = xtx_q('#xtx_market_select');
  const xtx_rangeTabs = xtx_q('#xtx_market_range');
  const xtx_quote = xtx_q('#xtx_market_quote');
  const xtx_chartArea = xtx_q('#xtx_market_chart');
  const xtx_chart = xtx_lineChart(xtx_chartArea);
  const xtx_canvas = xtx_q('canvas',xtx_chartArea);
  let xtx_selected = xtx_indices[0];
  let xtx_range = '20';

  function xtx_drawSelected() {
    const {close:xtx_close,changePercent:xtx_change,name:xtx_name,date:xtx_date,quoteSource:xtx_source} = xtx_selected;
    xtx_quote.innerHTML = `<strong>${xtx_num(xtx_close)}</strong>
      <span class="${xtx_tone(xtx_change)}">${xtx_delta(xtx_change,'%')}</span>
      <span class="xtx_muted">${xtx_date ? xtx_escape(xtx_date) + ' 收盘 · ' + xtx_quoteSourceLabel(xtx_source) : '暂无收盘数据'}</span>`;
    xtx_canvas.setAttribute('aria-label',`${xtx_name}近 ${xtx_range} 日收盘走势`);
    xtx_chart(xtx_selected.history.slice(-Number(xtx_range)));
  }

  xtx_select.innerHTML = xtx_indices.map(xtx_index =>
    `<button type="button" data-value="${xtx_escape(xtx_index.id)}">${xtx_escape(xtx_index.name)}</button>`
  ).join('');
  xtx_tabs(xtx_select,String(xtx_selected.id),xtx_id => {
    xtx_selected = xtx_indices.find(xtx_index => String(xtx_index.id) === xtx_id);
    xtx_drawSelected();
  });
  xtx_tabs(xtx_rangeTabs,xtx_range,xtx_value => {
    xtx_range = xtx_value;
    xtx_drawSelected();
  });
  xtx_select.hidden = xtx_rangeTabs.hidden = xtx_quote.hidden = false;
  xtx_drawSelected();

  const xtx_cards = xtx_q('#xtx_market_index_cards');
  xtx_cards.innerHTML = xtx_indices.map(xtx_index => `<article class="xtx_panel xtx_market_index_card">
      <div class="xtx_market_card_header">
        <h3><a href="${xtx_stockLink(xtx_index.id)}">${xtx_escape(xtx_index.name)} <span aria-hidden="true">↗</span></a></h3>
        <span class="xtx_code">${xtx_escape(xtx_index.code)}</span>
      </div>
      <p class="xtx_market_card_quote"><strong>${xtx_num(xtx_index.close)}</strong>
        <span class="${xtx_tone(xtx_index.changePercent)}">${xtx_delta(xtx_index.changePercent,'%')}</span></p>
      <div class="xtx_chart_area">
        <canvas role="img" aria-label="${xtx_escape(xtx_index.name)}近 20 日收盘走势"></canvas>
        <span class="xtx_chart_tip" hidden></span><p class="xtx_chart_empty">暂无走势。</p>
      </div>
    </article>`).join('');
  xtx_q('#xtx_market_indices').hidden = false;
  xtx_qa('.xtx_chart_area',xtx_cards).forEach((xtx_area,xtx_position) => {
    const xtx_miniChart = xtx_lineChart(xtx_area,{compact:true});
    xtx_miniChart(xtx_indices[xtx_position].history);
  });
}

async function xtx_marketOverview() {
  const xtx_status = xtx_q('#xtx_market_status');
  try {
    const xtx_data = await xtx_api('/market/overview');
    const xtx_date = xtx_q('#xtx_market_date');
    if (xtx_data.date) {
      xtx_date.textContent = '指数最新交易日 ' + xtx_data.date;
      xtx_date.hidden = false;
    }
    xtx_q('#xtx_market_overview').hidden = false;
    xtx_renderBreadth(xtx_data.breadth);
    xtx_renderIndices(xtx_data.indices);
    xtx_status.hidden = true;
  } catch (xtx_error) {
    xtx_status.classList.add('xtx_error');
    xtx_status.textContent = '市场概况暂不可用。' + xtx_errorText(xtx_error);
  }
}

export async function xtx_marketPage() {
  await Promise.all([xtx_marketOverview(),xtx_listPage('market')]);
}
