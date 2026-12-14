/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import * as xtx_market from '../models/xtx_market.js';
import * as xtx_auth from '../models/xtx_auth.js';
import { xtx_pool } from '../config/xtx_database.js';
import { xtx_cachedMarket } from '../services/xtx_market_cache.js';
import { xtx_fail, xtx_send, xtx_id, xtx_text, xtx_choice, xtx_paging, xtx_username, xtx_password } from './xtx_http.js';

export async function xtx_health(xtx_req, xtx_res) {
  await xtx_pool.query('SELECT 1 FROM xtx_securities LIMIT 1');
  return xtx_send(xtx_res,{database:'mysql',status:'ready'},'服务就绪');
}

export async function xtx_overview(xtx_req, xtx_res) {
  return xtx_marketResponse(xtx_res,'overview',xtx_market.xtx_overview);
}

export async function xtx_securities(xtx_req, xtx_res) {
  const xtx_type = xtx_choice(xtx_req.query.type ?? 'all',['all','stock','index'],'证券类型');
  const xtx_sort = xtx_choice(xtx_req.query.sort ?? 'code',['code','up','down','volume'],'排序方式');
  const [xtx_page,xtx_size] = xtx_paging(xtx_req.query);
  return xtx_marketResponse(xtx_res,`list:${xtx_type}:${xtx_sort}:${xtx_page}:${xtx_size}`,
    () => xtx_market.xtx_securities(xtx_type,xtx_sort,xtx_page,xtx_size));
}

export async function xtx_security(xtx_req, xtx_res) {
  const xtx_range = xtx_choice(xtx_req.query.range ?? '20',['5','20','all'],'图表区间');
  const xtx_securityId = xtx_id(xtx_req.params.id);
  return xtx_marketResponse(xtx_res,`detail:${xtx_securityId}:${xtx_range}`,
    () => xtx_market.xtx_security(xtx_securityId,xtx_range === 'all' ? 500 : Number(xtx_range)));
}

async function xtx_marketResponse(xtx_res,xtx_key,xtx_load) {
  const {data:xtx_data,cache:xtx_state} = await xtx_cachedMarket(xtx_key,xtx_load);
  xtx_res.set('X-XTX-Cache',xtx_state);
  if (xtx_data === null) xtx_fail(404,'证券不存在');
  return xtx_send(xtx_res,xtx_data);
}

export async function xtx_articles(xtx_req, xtx_res) {
  const xtx_category = xtx_choice(xtx_req.query.category ?? 'all',['all','editorial','market','industry','announcement','flash'],'资讯分类');
  return xtx_send(xtx_res,await xtx_market.xtx_articles(xtx_category,...xtx_paging(xtx_req.query)));
}

export async function xtx_article(xtx_req, xtx_res) {
  const xtx_item = await xtx_market.xtx_article(xtx_id(xtx_req.params.id));
  if (!xtx_item) xtx_fail(404,'资讯不存在');
  return xtx_send(xtx_res,xtx_item);
}

export async function xtx_search(xtx_req, xtx_res) {
  const xtx_term = xtx_text(xtx_req.query.q,'搜索词',1,80);
  const xtx_kind = xtx_choice(xtx_req.query.type ?? 'all',['all','securities','articles'],'结果类型');
  return xtx_send(xtx_res,await xtx_market.xtx_search(xtx_term,xtx_kind,...xtx_paging(xtx_req.query)));
}

export async function xtx_register(xtx_req, xtx_res) {
  const xtx_body = xtx_req.body || {};
  const xtx_item = await xtx_auth.xtx_createUser(xtx_username(xtx_body.username),xtx_password(xtx_body.password));
  return xtx_send(xtx_res,xtx_item,'注册成功',201);
}

export async function xtx_login(xtx_req, xtx_res) {
  const xtx_body = xtx_req.body || {};
  const xtx_item = await xtx_auth.xtx_loginUser(xtx_username(xtx_body.username),xtx_password(xtx_body.password));
  if (!xtx_item) xtx_fail(401,'用户名或密码错误');
  return xtx_send(xtx_res,xtx_item,'登录成功');
}

export async function xtx_session(xtx_req, xtx_res) {
  return xtx_send(xtx_res,xtx_req.xtx_user);
}

export async function xtx_logout(xtx_req, xtx_res) {
  await xtx_auth.xtx_revokeSession(xtx_req.xtx_token);
  return xtx_send(xtx_res,null,'已退出登录');
}

export async function xtx_watchlist(xtx_req, xtx_res) {
  return xtx_send(xtx_res,await xtx_market.xtx_watchlist(xtx_req.xtx_user.id));
}

export async function xtx_watchAdd(xtx_req, xtx_res) {
  const xtx_securityId = xtx_id(xtx_req.body?.securityId);
  if (!await xtx_market.xtx_saveWatch(xtx_req.xtx_user.id,xtx_securityId)) xtx_fail(404,'证券不存在');
  return xtx_send(xtx_res,{securityId:xtx_securityId},'已加入自选');
}

export async function xtx_watchRemove(xtx_req, xtx_res) {
  const xtx_securityId = xtx_id(xtx_req.params.id);
  await xtx_market.xtx_removeWatch(xtx_req.xtx_user.id,xtx_securityId);
  return xtx_send(xtx_res,{securityId:xtx_securityId},'已移出自选');
}
