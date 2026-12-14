/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import { xtx_readSession } from '../models/xtx_auth.js';

export function xtx_fail(xtx_status, xtx_message) {
  throw Object.assign(new Error(xtx_message), {status: xtx_status});
}
export function xtx_send(xtx_res, xtx_data, xtx_msg = '查询成功', xtx_status = 200) {
  return xtx_res.status(xtx_status).json({code: 0, msg: xtx_msg, data: xtx_data});
}
export function xtx_text(xtx_value, xtx_label, xtx_min, xtx_max) {
  const xtx_result = typeof xtx_value === 'string' ? xtx_value.trim() : '';
  if (xtx_result.length < xtx_min || xtx_result.length > xtx_max) {
    xtx_fail(400, xtx_label + '长度须为 ' + xtx_min + '–' + xtx_max + ' 个字符');
  }
  return xtx_result;
}
export function xtx_integer(xtx_value, xtx_min, xtx_max, xtx_label) {
  if (!['string','number'].includes(typeof xtx_value) || !/^\d+$/.test(String(xtx_value))) xtx_fail(400, xtx_label + '无效');
  const xtx_result = Number(xtx_value);
  if (!Number.isSafeInteger(xtx_result) || xtx_result < xtx_min || xtx_result > xtx_max) xtx_fail(400, xtx_label + '无效');
  return xtx_result;
}
export const xtx_id = xtx_value => xtx_integer(xtx_value, 1, 4294967295, '编号');
export function xtx_choice(xtx_value, xtx_values, xtx_label) {
  if (!xtx_values.includes(xtx_value)) xtx_fail(400, xtx_label + '无效');
  return xtx_value;
}
export function xtx_paging(xtx_query) {
  return [
    xtx_integer(xtx_query.page ?? 1, 1, 100000, '页码'),
    xtx_integer(xtx_query.size ?? 10, 1, 50, '每页数量')
  ];
}
export function xtx_username(xtx_value) {
  const xtx_name = xtx_text(xtx_value, '用户名', 3, 24);
  if (!/^[\p{Script=Han}a-zA-Z0-9_]+$/u.test(xtx_name)) xtx_fail(400, '用户名仅支持中文、英文字母、数字和下划线');
  return xtx_name;
}
export function xtx_password(xtx_value) {
  if (typeof xtx_value !== 'string' || xtx_value.length < 8 || xtx_value.length > 72 ||
      !/[A-Za-z]/.test(xtx_value) || !/\d/.test(xtx_value)) {
    xtx_fail(400, '密码须为 8–72 位，并包含英文字母和数字');
  }
  return xtx_value;
}
export async function xtx_requireUser(xtx_req, xtx_res, xtx_next) {
  const xtx_token = /^Bearer ([0-9a-f]{64})$/.exec(xtx_req.get('authorization') || '')?.[1];
  const xtx_user = xtx_token ? await xtx_readSession(xtx_token) : null;
  if (!xtx_user) xtx_fail(401, '请先登录');
  xtx_req.xtx_user = xtx_user;
  xtx_req.xtx_token = xtx_token;
  xtx_next();
}
export function xtx_requireAdmin(xtx_req, xtx_res, xtx_next) {
  if (xtx_req.xtx_user.role !== 'admin') xtx_fail(403, '需要管理员权限');
  xtx_next();
}
export function xtx_limit(xtx_count, xtx_span, xtx_keyFor = xtx_req => xtx_req.ip) {
  const xtx_windows = new Map();
  return (xtx_req, xtx_res, xtx_next) => {
    const xtx_now = Date.now();
    const xtx_key = xtx_keyFor(xtx_req);
    for (const [xtx_savedKey, xtx_item] of xtx_windows) {
      if (xtx_item.expiry <= xtx_now) xtx_windows.delete(xtx_savedKey);
    }
    const xtx_window = xtx_windows.get(xtx_key) || {count: 0, expiry: xtx_now + xtx_span};
    if (xtx_window.count >= xtx_count || xtx_windows.size >= 5000) xtx_fail(429, '请求过于频繁，请稍后重试');
    xtx_window.count += 1;
    xtx_windows.set(xtx_key, xtx_window);
    xtx_next();
  };
}
