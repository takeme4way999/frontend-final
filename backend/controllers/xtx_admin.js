/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import * as xtx_admin from '../models/xtx_admin.js';
import { xtx_passwordHash } from '../models/xtx_auth.js';
import { xtx_invalidateMarketCache } from '../services/xtx_market_cache.js';
import { xtx_fail, xtx_id, xtx_text, xtx_choice, xtx_paging, xtx_send, xtx_username, xtx_password, xtx_integer } from './xtx_http.js';

const xtx_categoryList = ['market','industry','announcement','flash'];
const xtx_entities = ['securities','articles','users'];

function xtx_date(xtx_input, xtx_withTime) {
  const xtx_raw = typeof xtx_input === 'string' ? xtx_input.trim().replace('T',' ') : '';
  const xtx_value = xtx_withTime && xtx_raw.length === 16 ? xtx_raw + ':00' : xtx_raw;
  const xtx_pattern = xtx_withTime ? /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/;
  if (!xtx_pattern.test(xtx_value) || Number(xtx_value.slice(0,4)) < 1000) xtx_fail(400,'日期格式无效');
  const xtx_dateValue = new Date(xtx_withTime ? xtx_value.replace(' ','T') + 'Z' : xtx_value + 'T00:00:00Z');
  if (!Number.isFinite(+xtx_dateValue) || !xtx_dateValue.toISOString().replace('T',' ').startsWith(xtx_value)) xtx_fail(400,'日期无效');
  return xtx_value;
}

function xtx_price(xtx_value) {
  if (!['number','string'].includes(typeof xtx_value) || !/^\d{1,10}(\.\d{1,2})?$/.test(String(xtx_value)) || Number(xtx_value) <= 0) {
    xtx_fail(400,'价格须大于零，最多保留两位小数');
  }
  return Number(xtx_value);
}

function xtx_quote(xtx_row) {
  if (!xtx_row) return null;
  const xtx_day = xtx_date(xtx_row.date, false);
  const xtx_open = xtx_price(xtx_row.open);
  const xtx_high = xtx_price(xtx_row.high);
  const xtx_low = xtx_price(xtx_row.low);
  const xtx_close = xtx_price(xtx_row.close);
  const xtx_volume = xtx_integer(xtx_row.volume, 0, Number.MAX_SAFE_INTEGER, '成交量');
  if (xtx_low > Math.min(xtx_open,xtx_close) || xtx_high < Math.max(xtx_open,xtx_close)) xtx_fail(400,'最高价和最低价须覆盖开收盘价');
  return [xtx_day,xtx_open,xtx_high,xtx_low,xtx_close,xtx_volume];
}

async function xtx_fields(xtx_entity, xtx_body, xtx_existingId) {
  if (xtx_entity === 'securities') {
    const xtx_code = xtx_text(xtx_body.code,'证券代码',6,6);
    if (!/^\d{6}$/.test(xtx_code)) xtx_fail(400,'证券代码须为 6 位数字');
    return {code:xtx_code, name:xtx_text(xtx_body.name,'证券名称',1,60), type:xtx_choice(xtx_body.type,['stock','index'],'证券类型')};
  }
  if (xtx_entity === 'articles') {
    return {
      title:xtx_text(xtx_body.title,'标题',2,140), category:xtx_choice(xtx_body.category,xtx_categoryList,'资讯分类'),
      excerpt:xtx_text(xtx_body.excerpt,'摘要',2,360), body:xtx_text(xtx_body.body,'正文',2,12000),
      source:xtx_text(xtx_body.source,'来源',2,80), publishedAt:xtx_date(xtx_body.publishedAt,true)
    };
  }
  const xtx_role = xtx_choice(xtx_body.role,['user','admin'],'用户角色');
  if (xtx_existingId === 1 && xtx_role !== 'admin') xtx_fail(409,'初始管理员须保留管理权限');
  const xtx_result = {username:xtx_username(xtx_body.username), role:xtx_role};
  if (!xtx_existingId || xtx_body.password) xtx_result.passwordHash = await xtx_passwordHash(xtx_password(xtx_body.password));
  return xtx_result;
}

export async function xtx_list(xtx_req, xtx_res) {
  const xtx_entity = xtx_choice(xtx_req.params.entity,xtx_entities,'管理实体');
  return xtx_send(xtx_res,await xtx_admin.xtx_adminList(
    xtx_entity, xtx_text(xtx_req.query.q || '', '搜索词', 0, 80), ...xtx_paging(xtx_req.query)
  ));
}

export async function xtx_write(xtx_req, xtx_res) {
  const xtx_entity = xtx_choice(xtx_req.params.entity,xtx_entities,'管理实体');
  const xtx_existingId = xtx_req.params.id ? xtx_id(xtx_req.params.id) : null;
  const xtx_body = xtx_req.body || {};
  const xtx_data = await xtx_admin.xtx_adminWrite(xtx_entity, await xtx_fields(xtx_entity,xtx_body,xtx_existingId),
    xtx_existingId, xtx_entity === 'securities' ? xtx_quote(xtx_body.quote) : null);
  if (!xtx_data) xtx_fail(404,'记录不存在');
  if (xtx_entity === 'securities') await xtx_invalidateMarketCache();
  return xtx_send(xtx_res,xtx_data,xtx_existingId ? '保存成功' : '新增成功',xtx_existingId ? 200 : 201);
}

export async function xtx_delete(xtx_req, xtx_res) {
  const xtx_entity = xtx_choice(xtx_req.params.entity,xtx_entities,'管理实体');
  const xtx_existingId = xtx_id(xtx_req.params.id);
  if (xtx_entity === 'users' && [1,xtx_req.xtx_user.id].includes(xtx_existingId)) xtx_fail(409,'无法删除初始管理员或当前账户');
  if (!await xtx_admin.xtx_adminDelete(xtx_entity,xtx_existingId)) xtx_fail(404,'记录不存在');
  if (xtx_entity === 'securities') await xtx_invalidateMarketCache();
  return xtx_send(xtx_res,{id:xtx_existingId},'删除成功');
}

export async function xtx_stats(xtx_req, xtx_res) {
  return xtx_send(xtx_res,await xtx_admin.xtx_adminStats());
}
