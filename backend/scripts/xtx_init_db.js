/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import { readFile as xtx_read } from 'node:fs/promises';
import xtx_mysql from 'mysql2/promise';
import { xtx_dbOptions, xtx_dbName } from '../config/xtx_database.js';
import { xtx_passwordHash } from '../models/xtx_auth.js';
import { xtx_invalidateMarketCache, xtx_closeMarketCache } from '../services/xtx_market_cache.js';

const xtx_password = process.env.XTX_ADMIN_PASSWORD;
if (xtx_password && (xtx_password.length < 8 || xtx_password.length > 72 || !/[A-Za-z]/.test(xtx_password) || !/\d/.test(xtx_password))) {
  throw new Error('XTX_ADMIN_PASSWORD 需为 8–72 位，至少含一个英文字母和一个数字');
}

const xtx_connection = await xtx_mysql.createConnection({...xtx_dbOptions, multipleStatements: true});
try {
  await xtx_connection.query('CREATE DATABASE IF NOT EXISTS `' + xtx_dbName + '` CHARACTER SET utf8mb4');
  await xtx_connection.changeUser({database: xtx_dbName});
  const [[xtx_row]] = await xtx_connection.query(
    "SELECT COUNT(*) AS xtx_count FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='xtx_sessions'"
  );
  if (!xtx_row.xtx_count) {
    await xtx_connection.query(await xtx_read(new URL('../xtx_schema.sql', import.meta.url), 'utf8'));
  } else {
    const [[xtx_existing]] = await xtx_connection.query('SELECT COUNT(*) AS xtx_count FROM xtx_securities');
    if (!xtx_existing.xtx_count) {
      const [[xtx_seeded]] = await xtx_connection.query("SELECT COUNT(*) AS xtx_count FROM xtx_users WHERE xtx_id=1");
      if (!xtx_seeded.xtx_count) await xtx_connection.query(await xtx_read(new URL('../xtx_schema.sql', import.meta.url), 'utf8'));
    }
  }
  const [[xtx_column]] = await xtx_connection.query(
    "SELECT CHARACTER_MAXIMUM_LENGTH AS xtx_length FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='xtx_users' AND COLUMN_NAME='xtx_password_hash'"
  );
  if (xtx_column?.xtx_length < 192) {
    await xtx_connection.query('ALTER TABLE xtx_users MODIFY xtx_password_hash VARCHAR(192) NOT NULL');
  }
  const [[xtx_sourceColumn]] = await xtx_connection.query(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='xtx_quotes' AND COLUMN_NAME='xtx_source'"
  );
  if (!xtx_sourceColumn) {
    await xtx_connection.query("ALTER TABLE xtx_quotes ADD COLUMN xtx_source ENUM('sample','eastmoney','manual') NOT NULL DEFAULT 'sample'");
  }
  await xtx_connection.query(await xtx_read(new URL('../xtx_market_snapshot.sql', import.meta.url), 'utf8'));
  await xtx_invalidateMarketCache();
  if (xtx_password) {
    await xtx_connection.execute(
      "UPDATE xtx_users SET xtx_password_hash=? WHERE xtx_id=1 AND xtx_role='admin' AND xtx_password_hash='disabled'",
      [await xtx_passwordHash(xtx_password)]
    );
  }
  console.log('数据库已准备：' + xtx_dbName);
} finally {
  xtx_closeMarketCache();
  await xtx_connection.end();
}
