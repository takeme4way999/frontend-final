/* 时间：2026-12-11 | 大模型：Codex（GPT-6） */
import {randomUUID as xtx_randomId} from 'node:crypto';
import {createClient as xtx_createRedis} from '@redis/client';
import {xtx_dbName} from '../config/xtx_database.js';

const xtx_url = process.env.REDIS_URL?.trim();
const xtx_prefix = `xtx:market:${xtx_dbName}:v1`;
const xtx_revisionKey = `${xtx_prefix}:revision`;
const xtx_ttl = 60;
let xtx_client;
let xtx_connecting;
let xtx_retryAfter = 0;
let xtx_pending = null;

async function xtx_readyClient() {
  if (!xtx_url || Date.now() < xtx_retryAfter) return null;
  if (xtx_client?.isReady) return xtx_client;
  if (!xtx_client) {
    try {
      xtx_client = xtx_createRedis({
        url:xtx_url, disableOfflineQueue:true,
        socket:{connectTimeout:500,reconnectStrategy:false},
        commandOptions:{timeout:500,rejectInFlight:true}
      });
      xtx_client.on('error',xtx_error => console.warn('[xtx] Redis 缓存连接异常',xtx_error.code || xtx_error.name));
    } catch {
      xtx_retryAfter = Infinity;
      console.warn('[xtx] REDIS_URL 无效，行情缓存已停用。');
      return null;
    }
  }
  xtx_connecting ??= xtx_client.connect().catch(() => {
    xtx_retryAfter = Date.now() + 5000;
  }).finally(() => { xtx_connecting = undefined; });
  await xtx_connecting;
  return xtx_client.isReady ? xtx_client : null;
}

async function xtx_flushRevision(xtx_redis) {
  const xtx_expected = xtx_pending;
  if (!xtx_expected) return;
  await xtx_redis.set(xtx_revisionKey,xtx_randomId());
  if (xtx_pending === xtx_expected) xtx_pending = null;
}

async function xtx_getRevision(xtx_redis) {
  const xtx_current = await xtx_redis.get(xtx_revisionKey);
  if (xtx_current) return xtx_current;
  const xtx_new = xtx_randomId();
  const xtx_created = await xtx_redis.set(xtx_revisionKey,xtx_new,{condition:'NX'});
  return xtx_created === 'OK' ? xtx_new : xtx_redis.get(xtx_revisionKey);
}

export async function xtx_cachedMarket(xtx_name,xtx_load) {
  const xtx_redis = await xtx_readyClient();
  let xtx_key;
  if (xtx_redis) {
    try {
      await xtx_flushRevision(xtx_redis);
      const xtx_revision = await xtx_getRevision(xtx_redis);
      if (xtx_revision) {
        xtx_key = `${xtx_prefix}:${xtx_revision}:${xtx_name}`;
        const xtx_value = await xtx_redis.get(xtx_key);
        if (xtx_value !== null) return {data:JSON.parse(xtx_value),cache:'HIT'};
      }
    } catch {
      xtx_key = undefined;
    }
  }
  const xtx_data = await xtx_load();
  if (xtx_key && xtx_data !== null && xtx_data.list?.length !== 0) {
    try {
      await xtx_redis.set(xtx_key,JSON.stringify(xtx_data),{expiration:{type:'EX',value:xtx_ttl}});
      return {data:xtx_data,cache:'MISS'};
    } catch {
      return {data:xtx_data,cache:'BYPASS'};
    }
  }
  return {data:xtx_data,cache:'BYPASS'};
}

export async function xtx_invalidateMarketCache() {
  if (!xtx_url) return;
  xtx_pending = Symbol();
  const xtx_redis = await xtx_readyClient();
  if (xtx_redis) {
    try {
      await xtx_flushRevision(xtx_redis);
    } catch {
      // The next healthy cache request retries invalidation before serving any entry.
    }
  }
}

export function xtx_closeMarketCache() {
  if (xtx_client?.isOpen) xtx_client.destroy();
}
