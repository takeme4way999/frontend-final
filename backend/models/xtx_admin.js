/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import { xtx_pool } from '../config/xtx_database.js';

const xtx_settings = {
  securities: {
    table: 'xtx_securities', fields: 'xtx_id AS id,xtx_code AS code,xtx_name AS name,xtx_type AS type',
    columns: {code:'xtx_code', name:'xtx_name', type:'xtx_type'}, search: ['xtx_code','xtx_name']
  },
  articles: {
    table: 'xtx_articles',
    fields: 'xtx_id AS id,xtx_title AS title,xtx_category AS category,xtx_excerpt AS excerpt,xtx_body AS body,xtx_source AS source,xtx_published_at AS publishedAt',
    columns: {title:'xtx_title', category:'xtx_category', excerpt:'xtx_excerpt', body:'xtx_body', source:'xtx_source', publishedAt:'xtx_published_at'},
    search: ['xtx_title','xtx_source']
  },
  users: {
    table: 'xtx_users', fields: 'xtx_id AS id,xtx_username AS username,xtx_role AS role,xtx_created_at AS createdAt',
    columns: {username:'xtx_username', role:'xtx_role', passwordHash:'xtx_password_hash'}, search: ['xtx_username']
  }
};

export async function xtx_adminList(xtx_entity, xtx_query, xtx_page, xtx_size) {
  const xtx_setting = xtx_settings[xtx_entity];
  const xtx_where = xtx_query ? ' WHERE ' + xtx_setting.search.map(xtx_column => xtx_column + " LIKE ? ESCAPE '!'").join(' OR ') : '';
  const xtx_args = xtx_query ? xtx_setting.search.map(() => '%' + xtx_query.replace(/[!%_]/g,'!$&') + '%') : [];
  const [[{total: xtx_total}]] = await xtx_pool.execute('SELECT COUNT(*) AS total FROM ' + xtx_setting.table + xtx_where, xtx_args);
  const [xtx_list] = await xtx_pool.execute(
    `SELECT ${xtx_setting.fields} FROM ${xtx_setting.table}${xtx_where} ORDER BY xtx_id DESC LIMIT ? OFFSET ?`,
    [...xtx_args, xtx_size, (xtx_page - 1) * xtx_size]
  );
  return {list: xtx_list, total: xtx_total, page: xtx_page, size: xtx_size};
}

export async function xtx_adminWrite(xtx_entity, xtx_input, xtx_id, xtx_quote) {
  const xtx_setting = xtx_settings[xtx_entity];
  const xtx_columns = Object.keys(xtx_input).map(xtx_key => xtx_setting.columns[xtx_key]);
  const xtx_vals = Object.values(xtx_input);
  const xtx_conn = await xtx_pool.getConnection();
  try {
    await xtx_conn.beginTransaction();
    if (xtx_id) {
      const [xtx_result] = await xtx_conn.execute(
        'UPDATE ' + xtx_setting.table + ' SET ' + xtx_columns.map(xtx_col => xtx_col + '=?').join(', ') + ' WHERE xtx_id=?',
        [...xtx_vals, xtx_id]
      );
      if (!xtx_result.affectedRows) {
        await xtx_conn.rollback();
        return null;
      }
      if (xtx_entity === 'users' && xtx_input.passwordHash) {
        await xtx_conn.execute('DELETE FROM xtx_sessions WHERE xtx_user_id=?', [xtx_id]);
      }
    } else {
      const [xtx_result] = await xtx_conn.execute(
        `INSERT INTO ${xtx_setting.table} (${xtx_columns.join(',')}) VALUES (${xtx_columns.map(() => '?').join(',')})`, xtx_vals
      );
      xtx_id = xtx_result.insertId;
    }
    if (xtx_quote) {
      const [[{xtx_hasMarketData}]] = await xtx_conn.execute(`SELECT EXISTS(
        SELECT 1 FROM xtx_quotes WHERE xtx_security_id=? AND xtx_trade_date<=? AND xtx_source<>'sample'
      ) AS xtx_hasMarketData`, [xtx_id, xtx_quote[0]]);
      const xtx_source = xtx_hasMarketData ? 'manual' : 'sample';
      await xtx_conn.execute(`INSERT INTO xtx_quotes
        (xtx_security_id,xtx_trade_date,xtx_open,xtx_high,xtx_low,xtx_close,xtx_volume,xtx_source)
        VALUES (?,?,?,?,?,?,?,?) AS xtx_new
        ON DUPLICATE KEY UPDATE xtx_open=xtx_new.xtx_open,xtx_high=xtx_new.xtx_high,xtx_low=xtx_new.xtx_low,
          xtx_close=xtx_new.xtx_close,xtx_volume=xtx_new.xtx_volume,xtx_source=xtx_new.xtx_source`,
      [xtx_id, ...xtx_quote, xtx_source]);
    }
    const [[xtx_item]] = await xtx_conn.execute(
      `SELECT ${xtx_setting.fields} FROM ${xtx_setting.table} WHERE xtx_id=?`, [xtx_id]
    );
    await xtx_conn.commit();
    return xtx_item;
  } catch (xtx_error) {
    await xtx_conn.rollback();
    throw xtx_error;
  } finally {
    xtx_conn.release();
  }
}

export async function xtx_adminDelete(xtx_entity, xtx_id) {
  const [xtx_result] = await xtx_pool.execute('DELETE FROM ' + xtx_settings[xtx_entity].table + ' WHERE xtx_id=?', [xtx_id]);
  return Boolean(xtx_result.affectedRows);
}

export async function xtx_adminStats() {
  const [[xtx_totals]] = await xtx_pool.query(`SELECT
    (SELECT COUNT(*) FROM xtx_securities) AS securities,
    (SELECT COUNT(*) FROM xtx_articles) AS articles,
    (SELECT COUNT(*) FROM xtx_users) AS users,
    (SELECT COUNT(*) FROM xtx_watchlists) AS watchlists`);
  const [xtx_rows] = await xtx_pool.execute('SELECT xtx_category AS category,COUNT(*) AS count FROM xtx_articles GROUP BY xtx_category');
  const xtx_categories = ['market','industry','announcement','flash'].map(xtx_category =>
    ({category: xtx_category, count: xtx_rows.find(xtx_row => xtx_row.category === xtx_category)?.count || 0})
  );
  return {totals: xtx_totals, categories: xtx_categories};
}
