/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import {
  xtx_q,xtx_qa,xtx_api,xtx_category,xtx_escape,xtx_pager,xtx_state,xtx_errorText,
  xtx_session,xtx_loginLink,xtx_saveToken,xtx_toast,xtx_stockLink,xtx_newsLink
} from './xtx_shared.js';
import {xtx_bars} from './xtx_chart.js';

const xtx_e = xtx_escape;
const xtx_entities = {
  securities:{name:'证券',head:['代码','名称','类型'],fields:[
    ['code','证券代码','text',6],['name','证券名称','text',60],['type','证券类型','select',{stock:'A 股',index:'指数'}]
  ],cells:xtx_item => [xtx_e(xtx_item.code),'<a href="' + xtx_stockLink(xtx_item.id) + '">' + xtx_e(xtx_item.name) + '</a>',xtx_category[xtx_item.type]]},
  articles:{name:'资讯',head:['标题','分类','来源','发布时间'],fields:[
    ['title','资讯标题','text',140],['category','资讯分类','select',{market:'市场',industry:'行业',announcement:'公告',flash:'快讯'}],
    ['excerpt','摘要','textarea',360],['body','正文','textarea',12000],['source','来源','text',80],['publishedAt','发布时间','datetime-local']
  ],cells:xtx_item => ['<a href="' + xtx_newsLink(xtx_item.id) + '">' + xtx_e(xtx_item.title) + '</a>',
    xtx_category[xtx_item.category],xtx_e(xtx_item.source),xtx_e(xtx_item.publishedAt)]},
  users:{name:'用户',head:['用户名','角色','注册时间'],fields:[
    ['username','用户名','text',24],['role','用户角色','select',{user:'普通用户',admin:'管理员'}],['password','密码','password',72]
  ],cells:xtx_item => [xtx_e(xtx_item.username),xtx_item.role === 'admin' ? '管理员' : '普通用户',xtx_e(xtx_item.createdAt)]}
};
const xtx_quoteFields = [
  ['date','交易日','date'],['open','开盘','number'],['high','最高','number'],['low','最低','number'],['close','收盘','number'],['volume','成交量','number']
];

function xtx_deny(xtx_error) {
  if (xtx_error?.status === 401) {
    xtx_saveToken(null);
    location.replace(xtx_loginLink());
  } else {
    xtx_q('#xtx_admin_content').hidden = true;
    const xtx_new = xtx_q('#xtx_new');
    if (xtx_new) xtx_new.hidden = true;
    xtx_state(xtx_q('#xtx_admin_notice'),xtx_errorText(xtx_error),true);
  }
}
export async function xtx_adminPage(xtx_page) {
  try {
    const xtx_user = await xtx_session();
    if (!xtx_user) { location.replace(xtx_loginLink()); return; }
    if (xtx_user.role !== 'admin') throw Object.assign(new Error('此页面需要管理员权限。'),{status:403});
    xtx_q('#xtx_admin_content').hidden = false;
    if (xtx_page === 'admin') await xtx_dashboard();
    else await xtx_editorPage(xtx_page.slice(6),xtx_user);
  } catch (xtx_error) { xtx_deny(xtx_error); }
}
async function xtx_dashboard() {
  const xtx_canvas = xtx_q('.xtx_stats_chart canvas');
  const xtx_button = xtx_q('#xtx_refresh_stats');
  let xtx_categories = [];
  const xtx_draw = () => { if (xtx_categories.length) xtx_bars(xtx_canvas,xtx_categories); };
  new ResizeObserver(xtx_draw).observe(xtx_canvas);

  async function xtx_load() {
    xtx_button.disabled = true;
    try {
      const xtx_data = await xtx_api('/admin/stats');
      const xtx_names = {securities:'证券',articles:'资讯',users:'用户',watchlists:'自选记录'};
      xtx_q('#xtx_metrics').innerHTML = Object.entries(xtx_names).map(([xtx_key,xtx_name]) =>
        '<div class="xtx_metric">' + xtx_name + '<strong>' + xtx_e(xtx_data.totals[xtx_key]) + '</strong></div>').join('');
      xtx_categories = xtx_data.categories;
      xtx_q('#xtx_stats_data').innerHTML = '<div class="xtx_stats_labels">' + xtx_categories.map(xtx_item =>
        '<span>' + xtx_e(xtx_category[xtx_item.category]) + ' ' + xtx_e(xtx_item.count) + ' 篇</span>').join('') + '</div>';
      xtx_draw();
    } catch (xtx_error) {
      if ([401,403].includes(xtx_error.status)) xtx_deny(xtx_error);
      else xtx_toast(xtx_errorText(xtx_error));
    } finally { xtx_button.disabled = false; }
  }
  xtx_button.addEventListener('click',xtx_load);
  await xtx_load();
}
function xtx_field([xtx_key,xtx_label,xtx_type,xtx_constraint],xtx_value,xtx_edit,xtx_quote = false) {
  const xtx_optional = xtx_quote || (xtx_edit && xtx_key === 'password');
  const xtx_attrs = ' name="' + xtx_key + '"' + (xtx_optional ? '' : ' required');
  const xtx_max = typeof xtx_constraint === 'number' ? ' maxlength="' + xtx_constraint + '"' : '';
  let xtx_control;
  if (xtx_type === 'select') {
    xtx_control = '<select' + xtx_attrs + '>' + Object.entries(xtx_constraint).map(([xtx_choice,xtx_text]) =>
      '<option value="' + xtx_choice + '"' + (xtx_value === xtx_choice ? ' selected' : '') + '>' + xtx_text + '</option>').join('') + '</select>';
  } else if (xtx_type === 'textarea') {
    xtx_control = '<textarea' + xtx_attrs + xtx_max + '>' + xtx_e(xtx_value) + '</textarea>';
  } else {
    const xtx_data = xtx_type === 'datetime-local' ? xtx_value.replace(' ','T') : xtx_value;
    const xtx_inputAttrs = {
      number:xtx_key === 'volume' ? ' min="0" step="1"' : ' min="0.01" step="0.01"',
      password:' minlength="8" autocomplete="new-password"' + (xtx_optional ? ' placeholder="留空保留原密码"' : ''),
      'datetime-local':' step="1"'
    };
    xtx_control = '<input type="' + xtx_type + '"' + xtx_attrs + xtx_max + (xtx_inputAttrs[xtx_type] || '') + ' value="' + xtx_e(xtx_data) + '">';
  }
  return '<label>' + xtx_label + xtx_control + '</label>';
}
async function xtx_editorPage(xtx_entity,xtx_user) {
  const xtx_properties = xtx_entities[xtx_entity];
  const xtx_route = '/admin/' + xtx_entity;
  const xtx_node = xtx_q('#xtx_results');
  const xtx_pagerNode = xtx_q('#xtx_pager');
  const xtx_new = xtx_q('#xtx_new');
  const xtx_filter = xtx_q('.xtx_filter_form');
  const xtx_dialog = xtx_q('#xtx_editor');
  const xtx_form = xtx_q('#xtx_editor_form');
  const xtx_status = xtx_q('.xtx_form_status',xtx_form);
  const xtx_save = xtx_q('button[type=submit],button:not([type])',xtx_form);
  let xtx_editId = null;
  let xtx_page = 1;
  let xtx_search = '';
  let xtx_request;
  xtx_new.hidden = false;

  function xtx_open(xtx_item) {
    xtx_editId = xtx_item?.id ?? null;
    xtx_q('#xtx_editor_title').textContent = (xtx_editId ? '编辑' : '新增') + xtx_properties.name;
    let xtx_html = xtx_properties.fields.map(xtx_fieldSpec =>
      xtx_field(xtx_fieldSpec,String(xtx_item?.[xtx_fieldSpec[0]] ?? ''),Boolean(xtx_editId))).join('');
    if (xtx_entity === 'securities') {
      xtx_html += '<fieldset class="xtx_quote_fields"><legend>新增或覆盖当日行情（可选）</legend>' +
        xtx_quoteFields.map(xtx_fieldSpec => xtx_field(xtx_fieldSpec,'',Boolean(xtx_editId),true)).join('') + '</fieldset>';
    }
    xtx_q('#xtx_editor_fields').innerHTML = xtx_html;
    xtx_status.textContent = '';
    xtx_dialog.showModal();
  }

  async function xtx_load() {
    xtx_request?.abort();
    const xtx_controller = new AbortController();
    xtx_request = xtx_controller;
    try {
      const xtx_data = await xtx_api(xtx_route,{query:{q:xtx_search,page:xtx_page,size:6},signal:xtx_controller.signal});
      if (xtx_controller !== xtx_request) return;
      if (xtx_page > Math.max(1,Math.ceil(xtx_data.total/xtx_data.size))) {
        xtx_page = Math.max(1,Math.ceil(xtx_data.total/xtx_data.size));
        await xtx_load();
        return;
      }
      if (!xtx_data.list.length) xtx_state(xtx_node,'没有匹配的记录。');
      else {
        xtx_node.innerHTML = `<div class="xtx_table_wrap"><table class="xtx_table"><thead><tr>
          ${[...xtx_properties.head,'操作'].map(xtx_head => '<th scope="col">' + xtx_head + '</th>').join('')}
          </tr></thead><tbody>${xtx_data.list.map(xtx_item => `<tr>
          ${xtx_properties.cells(xtx_item).map(xtx_cell => '<td>' + xtx_cell + '</td>').join('')}
          <td><div class="xtx_table_actions"><button type="button" class="xtx_button" data-action="edit" data-id="${xtx_item.id}">编辑</button>
          <button type="button" class="xtx_button xtx_danger" data-action="delete" data-id="${xtx_item.id}"
          ${xtx_entity === 'users' && [1,xtx_user.id].includes(xtx_item.id) ? 'disabled' : ''}>删除</button></div></td></tr>`).join('')}</tbody></table></div>`;
        for (const xtx_button of xtx_qa('[data-action]',xtx_node)) {
          const xtx_item = xtx_data.list.find(xtx_row => String(xtx_row.id) === xtx_button.dataset.id);
          xtx_button.addEventListener('click',async () => {
            if (xtx_button.dataset.action === 'edit') { xtx_open(xtx_item); return; }
            if (!confirm('删除这条' + xtx_properties.name + '记录？')) return;
            xtx_button.disabled = true;
            try {
              await xtx_api(xtx_route + '/' + xtx_item.id,{method:'DELETE'});
              xtx_toast('删除成功');
              await xtx_load();
            } catch (xtx_error) {
              if ([401,403].includes(xtx_error.status)) xtx_deny(xtx_error);
              else xtx_toast(xtx_errorText(xtx_error));
              xtx_button.disabled = false;
            }
          });
        }
      }
      xtx_pager(xtx_pagerNode,xtx_data,xtx_value => { xtx_page = xtx_value; xtx_load(); });
    } catch (xtx_error) {
      if (xtx_error.name === 'AbortError') return;
      if ([401,403].includes(xtx_error.status)) xtx_deny(xtx_error);
      else xtx_state(xtx_node,xtx_errorText(xtx_error),true);
    }
  }

  xtx_filter.addEventListener('submit',xtx_event => {
    xtx_event.preventDefault();
    xtx_search = String(new FormData(xtx_filter).get('q')).trim();
    xtx_page = 1;
    xtx_load();
  });
  xtx_new.addEventListener('click',() => xtx_open(null));
  xtx_q('#xtx_cancel').addEventListener('click',() => xtx_dialog.close());
  xtx_form.addEventListener('submit',async xtx_event => {
    xtx_event.preventDefault();
    const xtx_input = new FormData(xtx_form);
    const xtx_body = Object.fromEntries(xtx_properties.fields.map(([xtx_key]) => [xtx_key,xtx_input.get(xtx_key)]));
    if (xtx_entity === 'securities') {
      const xtx_quote = Object.fromEntries(xtx_quoteFields.map(([xtx_key]) => [xtx_key,xtx_input.get(xtx_key)]));
      if (Object.values(xtx_quote).some(Boolean)) {
        if (!Object.values(xtx_quote).every(Boolean)) { xtx_status.textContent = '请填齐一日行情的全部字段。'; return; }
        xtx_body.quote = xtx_quote;
      }
    }
    xtx_save.disabled = true;
    xtx_status.textContent = '正在保存…';
    try {
      await xtx_api(xtx_route + (xtx_editId ? '/' + xtx_editId : ''),{method:xtx_editId ? 'PUT' : 'POST',body:xtx_body});
      xtx_dialog.close();
      xtx_toast('保存成功');
      if (!xtx_editId) {
        xtx_page = 1;
        xtx_search = '';
        xtx_q('[name=q]',xtx_filter).value = '';
      }
      await xtx_load();
    } catch (xtx_error) {
      if ([401,403].includes(xtx_error.status)) { xtx_dialog.close(); xtx_deny(xtx_error); }
      else xtx_status.textContent = xtx_errorText(xtx_error);
    } finally { xtx_save.disabled = false; }
  });
  await xtx_load();
}
