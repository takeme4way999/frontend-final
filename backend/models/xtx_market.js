/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import { xtx_pool } from '../config/xtx_database.js';

const xtx_quoteFields = `xtx_trade_date AS date, xtx_open AS open, xtx_high AS high,
  xtx_low AS low, xtx_close AS close, xtx_volume AS volume, xtx_source AS quoteSource`;
const xtx_securityFields = 's.xtx_id AS id, s.xtx_code AS code, s.xtx_name AS name, s.xtx_type AS type';
const xtx_currentJoins = `LEFT JOIN xtx_quotes q ON q.xtx_security_id=s.xtx_id AND q.xtx_trade_date=(
    SELECT MAX(x.xtx_trade_date) FROM xtx_quotes x WHERE x.xtx_security_id=s.xtx_id)
  LEFT JOIN xtx_quotes p ON p.xtx_security_id=s.xtx_id AND p.xtx_trade_date=(
    SELECT MAX(x.xtx_trade_date) FROM xtx_quotes x WHERE x.xtx_security_id=s.xtx_id AND x.xtx_trade_date<q.xtx_trade_date
      AND (x.xtx_source='sample')=(q.xtx_source='sample'))`;
const xtx_marketFields = `${xtx_securityFields}, q.xtx_trade_date AS date, q.xtx_open AS open,
  q.xtx_high AS high, q.xtx_low AS low, q.xtx_close AS close, q.xtx_volume AS volume, q.xtx_source AS quoteSource,
  ROUND(q.xtx_close - p.xtx_close,2) AS \`change\`,
  ROUND(100*(q.xtx_close-p.xtx_close)/NULLIF(p.xtx_close,0),2) AS changePercent`;
export const xtx_articleFields = 'xtx_id AS id, xtx_title AS title, xtx_category AS category, xtx_excerpt AS excerpt, xtx_source AS source, xtx_published_at AS publishedAt';
const xtx_sorts = {up: 'changePercent DESC', down: 'changePercent IS NULL, changePercent ASC', code: 's.xtx_code ASC', volume: 'q.xtx_volume DESC'};

export async function xtx_securities(xtx_type, xtx_sort, xtx_page, xtx_size) {
  const xtx_where = xtx_type === 'all' ? '' : 'WHERE s.xtx_type=?';
  const xtx_args = xtx_type === 'all' ? [] : [xtx_type];
  const [[{total: xtx_total}]] = await xtx_pool.execute('SELECT COUNT(*) AS total FROM xtx_securities s ' + xtx_where, xtx_args);
  const [xtx_list] = await xtx_pool.execute(
    `SELECT ${xtx_marketFields} FROM xtx_securities s ${xtx_currentJoins} ${xtx_where} ORDER BY ${xtx_sorts[xtx_sort]}, s.xtx_id LIMIT ? OFFSET ?`,
    [...xtx_args, xtx_size, (xtx_page - 1) * xtx_size]
  );
  return {list: xtx_list, total: xtx_total, page: xtx_page, size: xtx_size};
}

async function xtx_history(xtx_id, xtx_size, xtx_source) {
  if (!xtx_source) return [];
  const [xtx_items] = await xtx_pool.execute(
    `SELECT ${xtx_quoteFields} FROM xtx_quotes WHERE xtx_security_id=? AND (xtx_source='sample')=?
      ORDER BY xtx_trade_date DESC LIMIT ?`,
    [xtx_id, Number(xtx_source === 'sample'), xtx_size]
  );
  return xtx_items.reverse();
}

export async function xtx_security(xtx_id, xtx_range) {
  const [[xtx_item]] = await xtx_pool.execute(
    `SELECT ${xtx_marketFields} FROM xtx_securities s ${xtx_currentJoins} WHERE s.xtx_id=?`, [xtx_id]
  );
  if (!xtx_item) return null;
  return {...xtx_item, history: await xtx_history(xtx_id, xtx_range, xtx_item.quoteSource)};
}

export async function xtx_overview() {
  const [xtx_indices] = await xtx_pool.execute(
    `SELECT ${xtx_marketFields} FROM xtx_securities s ${xtx_currentJoins}
      WHERE s.xtx_type='index' AND s.xtx_code IN ('000001','399001','399006')
      ORDER BY FIELD(s.xtx_code,'000001','399001','399006')`
  );
  const xtx_date = xtx_indices.map(xtx_index => xtx_index.date || '').sort().at(-1) || null;
  const xtx_simulated = !xtx_indices.some(xtx_index => xtx_index.date === xtx_date &&
    xtx_index.quoteSource && xtx_index.quoteSource !== 'sample');
  const [[xtx_counts]] = await xtx_pool.execute(
    `SELECT COUNT(p.xtx_close) AS sampled, COALESCE(SUM(q.xtx_close>p.xtx_close),0) AS rising,
      COALESCE(SUM(q.xtx_close=p.xtx_close),0) AS flat, COALESCE(SUM(q.xtx_close<p.xtx_close),0) AS falling
      FROM xtx_securities s ${xtx_currentJoins} WHERE s.xtx_type='stock'
        AND (? IS NULL OR (q.xtx_trade_date=? AND (q.xtx_source='sample')=?))`,
    [xtx_date, xtx_date, Number(xtx_simulated)]
  );
  return {
    date: xtx_date, simulated: xtx_simulated,
    indices: await Promise.all(xtx_indices.map(async xtx_index => ({
      ...xtx_index, history: await xtx_history(xtx_index.id, 20, xtx_index.quoteSource)
    }))),
    breadth: Object.fromEntries(Object.entries(xtx_counts).map(([xtx_key, xtx_val]) => [xtx_key, Number(xtx_val)]))
  };
}

export async function xtx_articles(xtx_category, xtx_page, xtx_size) {
  const xtx_where = xtx_category === 'all' ? '' : xtx_category === 'editorial' ? "WHERE xtx_category<>'flash'" : 'WHERE xtx_category=?';
  const xtx_args = xtx_category === 'all' || xtx_category === 'editorial' ? [] : [xtx_category];
  const [[{total: xtx_total}]] = await xtx_pool.execute('SELECT COUNT(*) AS total FROM xtx_articles ' + xtx_where, xtx_args);
  const [xtx_list] = await xtx_pool.execute(
    `SELECT ${xtx_articleFields} FROM xtx_articles ${xtx_where} ORDER BY xtx_published_at DESC,xtx_id DESC LIMIT ? OFFSET ?`,
    [...xtx_args, xtx_size, (xtx_page - 1) * xtx_size]
  );
  return {list: xtx_list, total: xtx_total, page: xtx_page, size: xtx_size};
}

export async function xtx_article(xtx_id) {
  const [[xtx_item]] = await xtx_pool.execute(
    `SELECT ${xtx_articleFields}, xtx_body AS body FROM xtx_articles WHERE xtx_id=?`, [xtx_id]
  );
  return xtx_item;
}

export async function xtx_search(xtx_term, xtx_kind, xtx_page, xtx_size) {
  const xtx_queries = [];
  const xtx_args = [];
  const xtx_like = '%' + xtx_term.replace(/[!%_]/g,'!$&') + '%';
  if (xtx_kind !== 'articles') {
    xtx_queries.push(`SELECT xtx_id AS id, 'securities' AS kind, xtx_name AS title, xtx_code AS code, xtx_type AS category,
      '' AS excerpt FROM xtx_securities WHERE xtx_code LIKE ? ESCAPE '!' OR xtx_name LIKE ? ESCAPE '!'`);
    xtx_args.push(xtx_like, xtx_like);
  }
  if (xtx_kind !== 'securities') {
    xtx_queries.push(`SELECT xtx_id, 'articles', xtx_title, NULL, xtx_category, xtx_excerpt
      FROM xtx_articles WHERE xtx_title LIKE ? ESCAPE '!'`);
    xtx_args.push(xtx_like);
  }
  const xtx_sql = xtx_queries[0].startsWith('SELECT xtx_id AS') ? xtx_queries.join(' UNION ALL ') :
    `SELECT xtx_id AS id, 'articles' AS kind, xtx_title AS title, NULL AS code, xtx_category AS category,
      xtx_excerpt AS excerpt FROM xtx_articles WHERE xtx_title LIKE ? ESCAPE '!'`;
  const [[{total: xtx_total}]] = await xtx_pool.execute(`SELECT COUNT(*) AS total FROM (${xtx_sql}) AS xtx_results`, xtx_args);
  const [xtx_list] = await xtx_pool.execute(
    `SELECT * FROM (${xtx_sql}) AS xtx_results ORDER BY kind DESC, id DESC LIMIT ? OFFSET ?`,
    [...xtx_args, xtx_size, (xtx_page - 1) * xtx_size]
  );
  return {list: xtx_list, total: xtx_total, page: xtx_page, size: xtx_size};
}

export async function xtx_watchlist(xtx_userId) {
  const [xtx_list] = await xtx_pool.execute(
    `SELECT ${xtx_marketFields}, w.xtx_added_at AS addedAt FROM xtx_watchlists w
      JOIN xtx_securities s ON s.xtx_id=w.xtx_security_id ${xtx_currentJoins}
      WHERE w.xtx_user_id=? ORDER BY w.xtx_added_at DESC,s.xtx_id DESC`, [xtx_userId]
  );
  return {list: xtx_list, total: xtx_list.length};
}

export async function xtx_saveWatch(xtx_userId, xtx_securityId) {
  const [xtx_result] = await xtx_pool.execute(
    `INSERT INTO xtx_watchlists (xtx_user_id,xtx_security_id) SELECT ?,xtx_id FROM xtx_securities WHERE xtx_id=?
      ON DUPLICATE KEY UPDATE xtx_added_at=xtx_added_at`, [xtx_userId, xtx_securityId]
  );
  return !!xtx_result.affectedRows;
}

export async function xtx_removeWatch(xtx_userId, xtx_securityId) {
  await xtx_pool.execute('DELETE FROM xtx_watchlists WHERE xtx_user_id=? AND xtx_security_id=?', [xtx_userId, xtx_securityId]);
}
