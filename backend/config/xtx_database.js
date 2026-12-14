/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import * as xtx_fs from 'node:fs';
import * as xtx_util from 'node:util';
import xtx_mysql from 'mysql2/promise';
import xtx_driver from 'mysql2';

const xtx_envFile = new URL('../.env', import.meta.url);
if (xtx_fs.existsSync(xtx_envFile)) {
  const xtx_env = xtx_util.parseEnv(xtx_fs.readFileSync(xtx_envFile, 'utf8'));
  for (const [xtx_key, xtx_value] of Object.entries(xtx_env)) process.env[xtx_key] ??= xtx_value;
}

export const xtx_dbName = process.env.DB_NAME || 'xtx_tonghuashun';
if (!/^[a-z][a-z0-9_]{0,63}$/i.test(xtx_dbName)) throw new Error('DB_NAME 格式无效');

export const xtx_dbOptions = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  socketPath: process.env.DB_SOCKET || undefined,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  charset: 'utf8mb4',
  dateStrings: true,
  decimalNumbers: true,
  timezone: '+00:00',
  // MySQL treats Windows named pipes as non-TLS during a full SHA-2 login.
  authPlugins: process.platform === 'win32' && process.env.DB_SOCKET ? {
    caching_sha2_password: xtx_driver.authPlugins.caching_sha2_password({overrideIsSecure:false})
  } : undefined,
  connectTimeout: 5000
};

export const xtx_pool = xtx_mysql.createPool({
  ...xtx_dbOptions, database: xtx_dbName, connectionLimit: 8, queueLimit: 40
});
