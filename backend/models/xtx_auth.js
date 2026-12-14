/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import { scrypt as xtx_scrypt, randomBytes as xtx_random, timingSafeEqual as xtx_equal, createHash as xtx_hash } from 'node:crypto';
import { promisify as xtx_promisify } from 'node:util';
import { xtx_pool } from '../config/xtx_database.js';

const xtx_derive = xtx_promisify(xtx_scrypt);
const xtx_userFields = 'xtx_id AS id, xtx_username AS username, xtx_role AS role, xtx_created_at AS createdAt';
const xtx_fakeHash = '0'.repeat(32) + ':' + '0'.repeat(128);

export async function xtx_passwordHash(xtx_password) {
  const xtx_salt = xtx_random(16).toString('hex');
  return xtx_salt + ':' + (await xtx_derive(xtx_password, xtx_salt, 64)).toString('hex');
}

export async function xtx_matchPassword(xtx_value, xtx_stored) {
  const xtx_active = typeof xtx_stored === 'string' && /^[0-9a-f]{32}:[0-9a-f]{128}$/.test(xtx_stored);
  const [xtx_salt, xtx_expected] = (xtx_active ? xtx_stored : xtx_fakeHash).split(':');
  const xtx_result = await xtx_derive(xtx_value, xtx_salt, 64);
  return xtx_equal(xtx_result, Buffer.from(xtx_expected, 'hex')) && xtx_active;
}

const xtx_tokenHash = xtx_token => xtx_hash('sha256').update(xtx_token).digest('hex');

export async function xtx_createUser(xtx_username, xtx_password) {
  const [xtx_result] = await xtx_pool.execute(
    'INSERT INTO xtx_users (xtx_username,xtx_password_hash) VALUES (?,?)',
    [xtx_username, await xtx_passwordHash(xtx_password)]
  );
  return {id: xtx_result.insertId, username: xtx_username, role: 'user'};
}

export async function xtx_loginUser(xtx_username, xtx_password) {
  const [[xtx_user]] = await xtx_pool.execute(
    'SELECT ' + xtx_userFields + ', xtx_password_hash FROM xtx_users WHERE xtx_username=?',
    [xtx_username]
  );
  if (!await xtx_matchPassword(xtx_password, xtx_user?.xtx_password_hash)) return null;
  delete xtx_user.xtx_password_hash;
  const xtx_token = xtx_random(32).toString('hex');
  await xtx_pool.execute(
    'INSERT INTO xtx_sessions (xtx_token_hash,xtx_user_id,xtx_expires_at) VALUES (?,?,UTC_TIMESTAMP()+INTERVAL 7 DAY)',
    [xtx_tokenHash(xtx_token), xtx_user.id]
  );
  return {user: xtx_user, token: xtx_token};
}

export async function xtx_readSession(xtx_token) {
  const [[xtx_user]] = await xtx_pool.execute(
    'SELECT ' + xtx_userFields + ' FROM xtx_sessions JOIN xtx_users ON xtx_user_id=xtx_id WHERE xtx_token_hash=? AND xtx_expires_at>UTC_TIMESTAMP()',
    [xtx_tokenHash(xtx_token)]
  );
  return xtx_user;
}

export async function xtx_revokeSession(xtx_token) {
  await xtx_pool.execute('DELETE FROM xtx_sessions WHERE xtx_token_hash=?', [xtx_tokenHash(xtx_token)]);
}
