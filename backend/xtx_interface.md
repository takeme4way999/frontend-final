<!-- 时间：2026-12-07 | 大模型：Codex（GPT-6） -->
# REST API 接口记录

## 2026-12-07 · 首次实现

本地基址为 `http://127.0.0.1:9909`。提交请求体使用 JSON，认证接口需要 `Authorization: Bearer <token>`。分页默认 1 页、每页 10 条，上限 50 条。响应示例为缩减样例。

```json
{"code":401,"msg":"请先登录","data":null}
{"code":403,"msg":"需要管理员权限","data":null}
{"code":503,"msg":"摘要服务尚未配置","data":null}
```

### `GET /api/health`

请求参数：无

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"database":"mysql","status":"ready"}}
```

### `GET /api/market/overview`

请求参数：无。返回首页指数、20 日历史及样本涨跌分布。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"date":"2026-06-12","simulated":true,"indices":[{"id":1,"code":"000001","name":"上证指数","type":"index","date":"2026-06-12","open":258.89,"high":261.42,"low":255.22,"close":3384.02,"volume":9000000,"change":5.41,"changePercent":2.14,"history":[]}],"breadth":{"sampled":12,"rising":8,"flat":0,"falling":4}}}
```

### `GET /api/securities`

请求参数：`?type=stock&sort=up&page=1&size=10`。type 为 all、stock、index，sort 为 code、up、down、volume。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"list":[{"id":6,"code":"300750","name":"宁德时代","type":"stock","date":"2026-06-12","open":258.89,"high":261.42,"low":255.22,"close":258.32,"volume":9000000,"change":5.41,"changePercent":2.14}],"total":12,"page":1,"size":10}}
```

### `GET /api/securities/:id`

请求参数：例如 `/api/securities/6?range=5`。range 为 5、20 或 all（最近最多 500 条）。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"id":6,"code":"300750","name":"宁德时代","type":"stock","date":"2026-06-12","open":258.89,"high":261.42,"low":255.22,"close":258.32,"volume":9000000,"change":5.41,"changePercent":2.14,"history":[{"date":"2026-06-12","open":258.89,"high":261.42,"low":255.22,"close":258.32,"volume":9000000}]}}
```

### `GET /api/articles`

请求参数：`?category=industry&page=1&size=10`。category 为 all、editorial（不含快讯）、market、industry、announcement、flash。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"list":[{"id":8,"title":"储能行业资讯：电网侧调节需求","category":"industry","excerpt":"了解储能时长、装机功率和电量指标的含义。","source":"课程行业研究","publishedAt":"2026-06-12 08:40:00"}],"total":3,"page":1,"size":10}}
```

### `GET /api/articles/:id`

请求参数：例如 `/api/articles/8`。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"id":8,"title":"储能行业资讯：电网侧调节需求","category":"industry","excerpt":"了解储能时长、装机功率和电量指标的含义。","source":"课程行业研究","publishedAt":"2026-06-12 08:40:00","body":"了解储能时长、装机功率和电量指标的含义。\n\n产业链分析可以先明确上游材料、中游制造和下游应用。"}}
```

### `GET /api/search`

请求参数：`?q=储能&type=articles&page=1&size=10`。q 为 1–80 字，type 为 all、securities、articles。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"list":[{"id":8,"kind":"articles","title":"储能行业资讯：电网侧调节需求","code":null,"category":"industry","excerpt":"了解储能时长、装机功率和电量指标的含义。"}],"total":1,"page":1,"size":10}}
```

### `POST /api/auth/register`

请求参数：`{"username":"quote_student","password":"<YOUR_PASSWORD>"}`。仅创建普通用户。

HTTP 201 响应

```json
{"code":0,"msg":"注册成功","data":{"id":17,"username":"quote_student","role":"user"}}
```

### `POST /api/auth/login`

请求参数：`{"username":"quote_student","password":"<YOUR_PASSWORD>"}`。会话在七天内有效。

HTTP 200 响应

```json
{"code":0,"msg":"登录成功","data":{"user":{"id":17,"username":"quote_student","role":"user","createdAt":"2026-12-07 16:00:00"},"token":"<SESSION_TOKEN>"}}
```

### `GET /api/auth/session`

请求参数：需登录。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"id":17,"username":"quote_student","role":"user","createdAt":"2026-12-07 16:00:00"}}
```

### `POST /api/auth/logout`

请求参数：需登录。注销当前会话。

HTTP 200 响应

```json
{"code":0,"msg":"已退出登录","data":null}
```

### `GET /api/me/watchlist`

请求参数：需登录。返回当前用户自选。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"list":[{"id":6,"code":"300750","name":"宁德时代","type":"stock","date":"2026-06-12","open":258.89,"high":261.42,"low":255.22,"close":258.32,"volume":9000000,"change":5.41,"changePercent":2.14,"addedAt":"2026-12-07 16:00:00"}],"total":1}}
```

### `POST /api/me/watchlist`

请求参数：需登录。`{"securityId":6}`。重复添加返回成功。

HTTP 200 响应

```json
{"code":0,"msg":"已加入自选","data":{"securityId":6}}
```

### `DELETE /api/me/watchlist/:id`

请求参数：需登录。例如 `/api/me/watchlist/6`，重复移出返回成功。

HTTP 200 响应

```json
{"code":0,"msg":"已移出自选","data":{"securityId":6}}
```

### `POST /api/articles/:id/summary`

请求参数：需登录。例如 `/api/articles/8/summary`。服务端按资讯 ID 获取正文。

HTTP 200 响应

```json
{"code":0,"msg":"摘要已生成","data":{"summary":"这是一段示例摘要。文章介绍了储能的装机功率、电量以及调节需求。","model":"configured-model"}}
```

### `GET /api/admin/stats`

请求参数：需管理员。返回数据库实时汇总。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"totals":{"securities":16,"articles":16,"users":8,"watchlists":10},"categories":[{"category":"market","count":3},{"category":"industry","count":3},{"category":"announcement","count":2},{"category":"flash","count":8}]}}
```

### `GET /api/admin/securities`

请求参数：需管理员。`?q=课程&page=1&size=10`，q 可留空。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"list":[{"id":17,"code":"990901","name":"课程测试证券","type":"stock"}],"total":1,"page":1,"size":10}}
```

### `POST /api/admin/securities`

请求参数：需管理员。`{"code":"990901","name":"课程测试证券","type":"stock","quote":{"date":"2026-06-12","open":10,"high":11,"low":9,"close":10.5,"volume":12000}}`。

HTTP 201 响应

```json
{"code":0,"msg":"新增成功","data":{"id":17,"code":"990901","name":"课程测试证券","type":"stock"}}
```

### `PUT /api/admin/securities/:id`

请求参数：需管理员，例如 `/api/admin/securities/17`。`{"code":"990901","name":"课程证券示例","type":"stock"}`。quote 可选，按交易日新增或覆盖。

HTTP 200 响应

```json
{"code":0,"msg":"保存成功","data":{"id":17,"code":"990901","name":"课程证券示例","type":"stock"}}
```

### `DELETE /api/admin/securities/:id`

请求参数：需管理员。例如 `/api/admin/securities/17`。

HTTP 200 响应

```json
{"code":0,"msg":"删除成功","data":{"id":17}}
```

### `GET /api/admin/articles`

请求参数：需管理员。`?q=课程&page=1&size=10`，q 可留空。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"list":[{"id":17,"title":"课程测试资讯","category":"market","excerpt":"模拟摘要","body":"用于课程演示的模拟正文。","source":"课程编辑","publishedAt":"2026-06-12 16:00:00"}],"total":1,"page":1,"size":10}}
```

### `POST /api/admin/articles`

请求参数：需管理员。`{"title":"课程测试资讯","category":"market","excerpt":"模拟摘要","body":"用于课程演示的模拟正文。","source":"课程编辑","publishedAt":"2026-06-12 16:00:00"}`。

HTTP 201 响应

```json
{"code":0,"msg":"新增成功","data":{"id":17,"title":"课程测试资讯","category":"market","excerpt":"模拟摘要","body":"用于课程演示的模拟正文。","source":"课程编辑","publishedAt":"2026-06-12 16:00:00"}}
```

### `PUT /api/admin/articles/:id`

请求参数：需管理员，例如 `/api/admin/articles/17`。`{"title":"课程编辑资讯","category":"market","excerpt":"模拟摘要","body":"已修改的模拟正文。","source":"课程编辑","publishedAt":"2026-06-12 16:00:00"}`。

HTTP 200 响应

```json
{"code":0,"msg":"保存成功","data":{"id":17,"title":"课程编辑资讯","category":"market","excerpt":"模拟摘要","body":"已修改的模拟正文。","source":"课程编辑","publishedAt":"2026-06-12 16:00:00"}}
```

### `DELETE /api/admin/articles/:id`

请求参数：需管理员。例如 `/api/admin/articles/17`。

HTTP 200 响应

```json
{"code":0,"msg":"删除成功","data":{"id":17}}
```

### `GET /api/admin/users`

请求参数：需管理员。`?q=course&page=1&size=10`，q 可留空。

HTTP 200 响应

```json
{"code":0,"msg":"查询成功","data":{"list":[{"id":17,"username":"course_test","role":"user","createdAt":"2026-12-07 16:00:00"}],"total":1,"page":1,"size":10}}
```

### `POST /api/admin/users`

请求参数：需管理员。`{"username":"course_test","role":"user","password":"<YOUR_PASSWORD>"}`。

HTTP 201 响应

```json
{"code":0,"msg":"新增成功","data":{"id":17,"username":"course_test","role":"user","createdAt":"2026-12-07 16:00:00"}}
```

### `PUT /api/admin/users/:id`

请求参数：需管理员，例如 `/api/admin/users/17`。`{"username":"course_test_edit","role":"user"}`。password 留空保留原密码。

HTTP 200 响应

```json
{"code":0,"msg":"保存成功","data":{"id":17,"username":"course_test_edit","role":"user","createdAt":"2026-12-07 16:00:00"}}
```

### `DELETE /api/admin/users/:id`

请求参数：需管理员。例如 `/api/admin/users/17`。

HTTP 200 响应

```json
{"code":0,"msg":"删除成功","data":{"id":17}}
```

## 2026-12-10 · 问财与 DeepSeek

### `POST /api/ai/chat`

需要登录。请求中的问题最多 500 字，可附带最多四轮历史问答。服务端以 MySQL 的 A 股模拟行情和最近资讯作参考。对话历史随请求提交，页面暂存本次对话。

请求示例

```json
{"message":"如何读懂指数的涨跌幅？","history":[]}
```

HTTP 200 响应示例

```json
{"code":0,"msg":"问答已生成","data":{"reply":"指数涨跌幅是相对前一交易日收盘点位计算的百分比。","model":"deepseek-flash"}}
```

HTTP 503 响应示例

```json
{"code":503,"msg":"问财服务尚未配置。","data":null}
```

`POST /api/articles/:id/summary` 与问财共用模型服务。资讯摘要接口沿用原有请求和响应字段。

## 2026-12-11 · 盘后行情快照

以下响应字段有新增。原有请求方法、参数、分页与外层 JSON 结构沿用。

- `GET /api/market/overview` 的 `data.simulated` 表示概况的最新交易日是否使用教学行情。`indices` 的指数和日线新增 `quoteSource`。`breadth` 统计当日具备可比前值的同类行情样本。
- `GET /api/securities`、`GET /api/securities/:id` 和 `GET /api/me/watchlist` 的证券行情新增 `quoteSource`。详情 `history` 内也返回相同字段。`eastmoney` 为东方财富盘后快照，`sample` 为教学行情，`manual` 为后台录入，缺行情时为 `null`。
- `volume` 以股计。涨跌幅以同类行情前一次收盘为基准。普通行情列表、详情、搜索和自选沿用现有证券 ID。
- 问财使用带日期和来源的指数收盘行情，课程资讯单独标记为教学模拟，问答接口响应格式不变。

`GET /api/securities/1?range=5` 的收盘字段示例

```json
{"id":1,"code":"000001","date":"2026-12-11","open":3616.7,"high":3634.02,"low":3604.43,"close":3629.1,"volume":55840353400,"quoteSource":"eastmoney","change":-23.61,"changePercent":-0.65}
```

## 2026-12-11 · Redis 行情缓存

`GET /api/market/overview`、`GET /api/securities`、`GET /api/securities/:id` 新增 `X-XTX-Cache` 响应头。请求参数、HTTP 状态和 JSON 结构保持原样。分页缓存按证券类型、排序、页号和每页数量组织。详情缓存按证券 ID 和历史区间组织。

| 响应头取值 | 含义 |
| --- | --- |
| `MISS` | 查询 MySQL，成功写入 60 秒缓存 |
| `HIT` | 返回 Redis 中的行情查询结果 |
| `BYPASS` | 直接返回 MySQL 查询结果，未写入缓存 |

正常测试时连续请求 `GET /api/securities/1?range=5`，确认第一次为 `MISS`，第二次为 `HIT`。管理员修改证券或导入行情后，再次打开对应页面会重新读取 MySQL。

## 2026-12-14 · Swagger 接口调试

- `GET /api-docs/` 打开本地 Swagger UI，通过 Try it out 调用本服务的 REST API。
- `GET /api-docs/openapi.json` 返回 OpenAPI 3.0 规范，可导入接口客户端。后台通用路由按证券、资讯与用户分别展示。
- 调试认证接口时，先调用 `POST /api/auth/login`，再把响应中的 `data.token` 填入 Swagger 的 Authorize。行情接口可在响应头检查 `X-XTX-Cache`。
