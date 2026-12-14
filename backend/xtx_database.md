<!-- 时间：2026-12-07 | 大模型：Codex（GPT-6） -->
# 数据库变更记录

## 2026-12-07 · MySQL 8 初始化

先创建并选择数据库，再执行建表和种子数据。样例账户初始禁用，`npm run db:init` 读取环境中的初始管理员密码激活 `xtx_admin`。用户密码通过 scrypt 加盐保存。

```sql
CREATE DATABASE IF NOT EXISTS xtx_tonghuashun CHARACTER SET utf8mb4;
USE xtx_tonghuashun;
-- 时间：2026-12-07 | 大模型：Codex（GPT-6）
-- 在已选定的专用数据库执行。行情、资讯及账户为课程样例。
CREATE TABLE IF NOT EXISTS xtx_users (
  xtx_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  xtx_username VARCHAR(24) NOT NULL UNIQUE,
  xtx_password_hash VARCHAR(160) NOT NULL,
  xtx_role ENUM('user','admin') NOT NULL DEFAULT 'user',
  xtx_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS xtx_securities (
  xtx_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  xtx_code VARCHAR(12) NOT NULL UNIQUE,
  xtx_name VARCHAR(60) NOT NULL,
  xtx_type ENUM('stock','index') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS xtx_quotes (
  xtx_security_id INT UNSIGNED NOT NULL,
  xtx_trade_date DATE NOT NULL,
  xtx_open DECIMAL(12,2) NOT NULL,
  xtx_high DECIMAL(12,2) NOT NULL,
  xtx_low DECIMAL(12,2) NOT NULL,
  xtx_close DECIMAL(12,2) NOT NULL,
  xtx_volume BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (xtx_security_id,xtx_trade_date),
  FOREIGN KEY (xtx_security_id) REFERENCES xtx_securities(xtx_id) ON DELETE CASCADE,
  CHECK (xtx_low > 0 AND xtx_high >= GREATEST(xtx_open,xtx_close) AND xtx_low <= LEAST(xtx_open,xtx_close))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS xtx_articles (
  xtx_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  xtx_title VARCHAR(140) NOT NULL,
  xtx_category ENUM('market','industry','announcement','flash') NOT NULL,
  xtx_excerpt VARCHAR(360) NOT NULL,
  xtx_body TEXT NOT NULL,
  xtx_source VARCHAR(80) NOT NULL,
  xtx_published_at DATETIME NOT NULL,
  INDEX (xtx_category,xtx_published_at,xtx_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS xtx_watchlists (
  xtx_user_id INT UNSIGNED NOT NULL,
  xtx_security_id INT UNSIGNED NOT NULL,
  xtx_added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (xtx_user_id,xtx_security_id),
  FOREIGN KEY (xtx_user_id) REFERENCES xtx_users(xtx_id) ON DELETE CASCADE,
  FOREIGN KEY (xtx_security_id) REFERENCES xtx_securities(xtx_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS xtx_sessions (
  xtx_token_hash CHAR(64) PRIMARY KEY,
  xtx_user_id INT UNSIGNED NOT NULL,
  xtx_expires_at DATETIME NOT NULL,
  INDEX (xtx_expires_at),
  FOREIGN KEY (xtx_user_id) REFERENCES xtx_users(xtx_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

START TRANSACTION;
INSERT INTO xtx_users (xtx_id,xtx_username,xtx_password_hash,xtx_role,xtx_created_at) VALUES
(1, 'xtx_admin', 'disabled', 'admin', '2026-06-10 09:00:00'),
(2, 'market_reader', 'disabled', 'user', '2026-06-10 09:00:00'),
(3, 'index_student', 'disabled', 'user', '2026-06-10 09:00:00'),
(4, 'news_reader', 'disabled', 'user', '2026-06-10 09:00:00'),
(5, 'chip_lab', 'disabled', 'user', '2026-06-10 09:00:00'),
(6, 'green_energy', 'disabled', 'user', '2026-06-10 09:00:00'),
(7, 'report_reader', 'disabled', 'user', '2026-06-10 09:00:00'),
(8, 'watchlist_lab', 'disabled', 'user', '2026-06-10 09:00:00')
ON DUPLICATE KEY UPDATE xtx_id=xtx_id;

INSERT INTO xtx_securities (xtx_id,xtx_code,xtx_name,xtx_type) VALUES
(1, '000001', '上证指数', 'index'),
(2, '399001', '深证成指', 'index'),
(3, '399006', '创业板指', 'index'),
(4, '000300', '沪深300', 'index'),
(5, '600519', '贵州茅台', 'stock'),
(6, '300750', '宁德时代', 'stock'),
(7, '002594', '比亚迪', 'stock'),
(8, '600036', '招商银行', 'stock'),
(9, '601318', '中国平安', 'stock'),
(10, '300059', '东方财富', 'stock'),
(11, '600276', '恒瑞医药', 'stock'),
(12, '688981', '中芯国际', 'stock'),
(13, '002230', '科大讯飞', 'stock'),
(14, '000858', '五粮液', 'stock'),
(15, '601012', '隆基绿能', 'stock'),
(16, '000333', '美的集团', 'stock')
ON DUPLICATE KEY UPDATE xtx_id=xtx_id;

-- 32 个工作日样例，起止日期均为教学数据。上一交易日价格按末日涨跌幅计算。
INSERT INTO xtx_quotes (xtx_security_id,xtx_trade_date,xtx_open,xtx_high,xtx_low,xtx_close,xtx_volume)
WITH RECURSIVE xtx_calendar AS (
  SELECT DATE('2026-04-27') AS xtx_day
  UNION ALL SELECT xtx_day + INTERVAL 1 DAY FROM xtx_calendar WHERE xtx_day < '2026-06-12'
), xtx_days AS (
  SELECT xtx_day, ROW_NUMBER() OVER (ORDER BY xtx_day) AS xtx_step
  FROM xtx_calendar WHERE WEEKDAY(xtx_day)<5 AND xtx_day NOT BETWEEN '2026-05-01' AND '2026-05-05'
), xtx_baselines AS (
  SELECT 1 AS xtx_id, '000001' AS xtx_code, 3384.02 AS xtx_latest, 3357.83 AS xtx_previous
  UNION ALL
  SELECT 2 AS xtx_id, '399001' AS xtx_code, 10624.32 AS xtx_latest, 10494.19 AS xtx_previous
  UNION ALL
  SELECT 3 AS xtx_id, '399006' AS xtx_code, 2184.66 AS xtx_latest, 2150.04 AS xtx_previous
  UNION ALL
  SELECT 4 AS xtx_id, '000300' AS xtx_code, 3968.28 AS xtx_latest, 3931.72 AS xtx_previous
  UNION ALL
  SELECT 5 AS xtx_id, '600519' AS xtx_code, 1472.80 AS xtx_latest, 1479.01 AS xtx_previous
  UNION ALL
  SELECT 6 AS xtx_id, '300750' AS xtx_code, 258.32 AS xtx_latest, 252.91 AS xtx_previous
  UNION ALL
  SELECT 7 AS xtx_id, '002594' AS xtx_code, 284.65 AS xtx_latest, 275.61 AS xtx_previous
  UNION ALL
  SELECT 8 AS xtx_id, '600036' AS xtx_code, 39.58 AS xtx_latest, 39.92 AS xtx_previous
  UNION ALL
  SELECT 9 AS xtx_id, '601318' AS xtx_code, 51.76 AS xtx_latest, 51.44 AS xtx_previous
  UNION ALL
  SELECT 10 AS xtx_id, '300059' AS xtx_code, 22.38 AS xtx_latest, 21.37 AS xtx_previous
  UNION ALL
  SELECT 11 AS xtx_id, '600276' AS xtx_code, 48.62 AS xtx_latest, 47.96 AS xtx_previous
  UNION ALL
  SELECT 12 AS xtx_id, '688981' AS xtx_code, 96.71 AS xtx_latest, 91.96 AS xtx_previous
  UNION ALL
  SELECT 13 AS xtx_id, '002230' AS xtx_code, 48.90 AS xtx_latest, 47.54 AS xtx_previous
  UNION ALL
  SELECT 14 AS xtx_id, '000858' AS xtx_code, 135.70 AS xtx_latest, 137.18 AS xtx_previous
  UNION ALL
  SELECT 15 AS xtx_id, '601012' AS xtx_code, 17.62 AS xtx_latest, 17.46 AS xtx_previous
  UNION ALL
  SELECT 16 AS xtx_id, '000333' AS xtx_code, 71.46 AS xtx_latest, 71.71 AS xtx_previous
), xtx_prices AS (
  SELECT b.xtx_id, d.xtx_day, d.xtx_step,
  CASE d.xtx_day WHEN '2026-06-12' THEN b.xtx_latest WHEN '2026-06-11' THEN b.xtx_previous
  ELSE ROUND(b.xtx_previous * (0.948 + 0.0017 * d.xtx_step + 0.008 * SIN(d.xtx_step * 1.18 + b.xtx_id/5) + 0.004 * COS(d.xtx_step * 2.9)),2)
  END AS xtx_price
  FROM xtx_baselines b JOIN xtx_securities s ON s.xtx_id=b.xtx_id AND s.xtx_code=b.xtx_code CROSS JOIN xtx_days d
)
SELECT xtx_id,xtx_day,ROUND(xtx_price*(1+0.004*SIN(xtx_step)),2),ROUND(xtx_price*1.012,2),
ROUND(xtx_price*0.988,2),xtx_price,ROUND((CASE WHEN xtx_id<=4 THEN 221000000 ELSE 5800000 END)*(1+0.07*xtx_id+0.2*SIN(xtx_step*1.414)))
FROM xtx_prices
ON DUPLICATE KEY UPDATE xtx_close=xtx_quotes.xtx_close;

INSERT INTO xtx_articles (xtx_id,xtx_title,xtx_category,xtx_excerpt,xtx_body,xtx_source,xtx_published_at) VALUES
(1, '科技板块领跑，主要指数集体收涨', 'market', '模拟收盘数据显示，创业板指涨幅居三大指数首位，科技板块表现活跃。', '模拟收盘数据显示，创业板指涨幅居三大指数首位，科技板块表现活跃。\n\n收盘价与上一交易日收盘价之差反映当日变动。观察模拟盘面时，可以把指数走势和样本证券的涨跌并排阅读。\n\n切换近 5 日和近 20 日，比较同一指数在不同观察窗口内的变化。再对照成交量，查看价格变化是否伴随成交活跃程度上升。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程行情观察', '2026-06-12 15:35:00'),
(2, '数字经济观察：算力产业链的三个环节', 'industry', '从计算芯片、数据中心到算力调度，梳理产业链的基本分工。', '从计算芯片、数据中心到算力调度，梳理产业链的基本分工。\n\n产业链分析可以先明确上游材料、中游制造和下游应用，再梳理产品如何流转。不同环节的投入和收入来源存在差异。\n\n阅读行业材料时，可将产品名称、应用市场及供应关系整理成表，并核对筛选结果里每只证券的行业背景。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程行业研究', '2026-06-12 14:20:00'),
(3, '公告速览：怎样读懂上市公司回购方案', 'announcement', '以教学案例解读回购用途、实施期限、资金来源等常见披露字段。', '以教学案例解读回购用途、实施期限、资金来源等常见披露字段。\n\n上市公司公告通常包含事项背景、关键数据、实施条件和时间表。阅读时优先定位与经营活动直接有关的字段。\n\n依据公告中的事实描述，区分预计事项和已经发生的变动。比较数据时，核对报告期与计量单位。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程公告解读', '2026-06-12 13:30:00'),
(4, '消费板块分化，量价关系如何观察', 'market', '从模拟行情中对照成交量与价格变化，了解量价读图方法。', '从模拟行情中对照成交量与价格变化，了解量价读图方法。\n\n收盘价与上一交易日收盘价之差反映当日变动。观察模拟盘面时，可以把指数走势和样本证券的涨跌并排阅读。\n\n切换近 5 日和近 20 日，比较同一指数在不同观察窗口内的变化。再对照成交量，查看价格变化是否伴随成交活跃程度上升。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程行情观察', '2026-06-12 11:50:00'),
(5, '新能源汽车产业观察：从电芯到整车', 'industry', '沿着原材料、电池系统与整车制造，了解各环节的业务关系。', '沿着原材料、电池系统与整车制造，了解各环节的业务关系。\n\n产业链分析可以先明确上游材料、中游制造和下游应用，再梳理产品如何流转。不同环节的投入和收入来源存在差异。\n\n阅读行业材料时，可将产品名称、应用市场及供应关系整理成表，并核对筛选结果里每只证券的行业背景。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程行业研究', '2026-06-12 10:35:00'),
(6, '定期报告里的经营现金流怎么看', 'announcement', '通过示例资产负债表和现金流量表，比较收入与经营回款。', '通过示例资产负债表和现金流量表，比较收入与经营回款。\n\n上市公司公告通常包含事项背景、关键数据、实施条件和时间表。阅读时优先定位与经营活动直接有关的字段。\n\n依据公告中的事实描述，区分预计事项和已经发生的变动。比较数据时，核对报告期与计量单位。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程公告解读', '2026-06-12 09:55:00'),
(7, '指数样本调整的基本原则', 'market', '介绍样本筛选、定期调整以及行业构成对指数的影响。', '介绍样本筛选、定期调整以及行业构成对指数的影响。\n\n收盘价与上一交易日收盘价之差反映当日变动。观察模拟盘面时，可以把指数走势和样本证券的涨跌并排阅读。\n\n切换近 5 日和近 20 日，比较同一指数在不同观察窗口内的变化。再对照成交量，查看价格变化是否伴随成交活跃程度上升。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程行情观察', '2026-06-12 09:05:00'),
(8, '储能行业资讯：电网侧调节需求', 'industry', '了解储能时长、装机功率和电量指标的含义。', '了解储能时长、装机功率和电量指标的含义。\n\n产业链分析可以先明确上游材料、中游制造和下游应用，再梳理产品如何流转。不同环节的投入和收入来源存在差异。\n\n阅读行业材料时，可将产品名称、应用市场及供应关系整理成表，并核对筛选结果里每只证券的行业背景。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程行业研究', '2026-06-12 08:40:00'),
(9, 'A 股三大指数模拟收盘集体上涨', 'flash', '沪深主要指数收高，创业板指表现活跃。', '沪深主要指数收高，创业板指表现活跃。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 15:00:00'),
(10, '半导体板块午后走强', 'flash', '芯片产业链相关样例证券呈现不同程度上涨。', '芯片产业链相关样例证券呈现不同程度上涨。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 14:26:00'),
(11, '证券板块成交较前一交易日放大', 'flash', '部分样例证券成交量上升。', '部分样例证券成交量上升。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 13:48:00'),
(12, '创业板指模拟午盘涨逾 1%', 'flash', '盘面受到多个成长行业样例共同影响。', '盘面受到多个成长行业样例共同影响。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 11:30:00'),
(13, '新能源板块早盘活跃', 'flash', '动力电池和整车部分样例证券录得上涨。', '动力电池和整车部分样例证券录得上涨。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 10:18:00'),
(14, '沪深主要指数模拟小幅高开', 'flash', '三个指数开盘涨跌幅均处于窄幅区间。', '三个指数开盘涨跌幅均处于窄幅区间。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 09:31:00'),
(15, '开盘前观察：关注海外市场变动', 'flash', '教学盘记录海外线索及经济数据日历两个观察维度。', '教学盘记录海外线索及经济数据日历两个观察维度。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 09:12:00'),
(16, '教学行情数据已更新至 6 月 12 日', 'flash', '已加载本交易日的模拟收盘数据。', '已加载本交易日的模拟收盘数据。\n\n此条快讯用于演示资讯时间线及详情页，通过发布时间排序。\n\n行情页提供证券的模拟价格、涨跌幅与交易历史，可在不同日期之间交叉核对。\n\n数据日期为 2026 年 6 月 12 日，内容为课程教学模拟。', '课程教学快讯', '2026-06-12 08:55:00')
ON DUPLICATE KEY UPDATE xtx_id=xtx_id;

INSERT INTO xtx_watchlists (xtx_user_id,xtx_security_id,xtx_added_at) VALUES
(2, 1, '2026-06-10 12:00:00'),
(2, 8, '2026-06-10 12:00:00'),
(3, 2, '2026-06-10 12:00:00'),
(3, 3, '2026-06-10 12:00:00'),
(4, 10, '2026-06-10 12:00:00'),
(5, 12, '2026-06-10 12:00:00'),
(6, 7, '2026-06-10 12:00:00'),
(6, 15, '2026-06-10 12:00:00'),
(7, 9, '2026-06-10 12:00:00'),
(8, 6, '2026-06-10 12:00:00')
ON DUPLICATE KEY UPDATE xtx_added_at=xtx_added_at;

-- 历史会话样例均已过期，用于测试过期保护。
INSERT INTO xtx_sessions (xtx_token_hash,xtx_user_id,xtx_expires_at) VALUES
(SHA2('xtx-expired-fixture-1',256),1,'2026-06-11 09:00:00'),
(SHA2('xtx-expired-fixture-2',256),2,'2026-06-11 09:00:00'),
(SHA2('xtx-expired-fixture-3',256),3,'2026-06-11 09:00:00'),
(SHA2('xtx-expired-fixture-4',256),4,'2026-06-11 09:00:00'),
(SHA2('xtx-expired-fixture-5',256),5,'2026-06-11 09:00:00'),
(SHA2('xtx-expired-fixture-6',256),6,'2026-06-11 09:00:00'),
(SHA2('xtx-expired-fixture-7',256),7,'2026-06-11 09:00:00'),
(SHA2('xtx-expired-fixture-8',256),8,'2026-06-11 09:00:00')
ON DUPLICATE KEY UPDATE xtx_expires_at=xtx_expires_at;

COMMIT;
```

## 2026-12-07 · 扩展密码字段

scrypt 散列加上分隔符共需 161 个字符。初始化脚本识别旧字段长度并执行以下升级。

```sql
ALTER TABLE xtx_users MODIFY xtx_password_hash VARCHAR(192) NOT NULL;
```

## 2026-12-11 · 东方财富盘后快照

`xtx_quotes` 新增数据来源字段。已有数据库由 `npm run db:init` 按需升级，再运行 `xtx_market_snapshot.sql`。

```sql
ALTER TABLE xtx_quotes ADD COLUMN xtx_source ENUM('sample','eastmoney','manual') NOT NULL DEFAULT 'sample';
```

快照覆盖原有 16 个证券的 30 个交易日，共 480 条，从 2026-11-02 至 2026-12-11。快照通过证券代码及类型关联现有 ID，同证券同交易日已有记录时保留原记录。建空库时先执行 `xtx_schema.sql`，再执行 `xtx_market_snapshot.sql`。提交用 SQL 已依次包含这两部分。

原始数据通过东方财富公开历史日线接口 `push2his.eastmoney.com/api/qt/stock/kline/get` 取得。参数 `klt=101` 为日线，`fqt=0` 为不复权，`secid` 区分市场和证券代码，成交量由手换算为股。
