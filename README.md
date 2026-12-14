<!-- 时间：2026-12-07 | 大模型：Codex（GPT-6） -->
# 同花顺 Web · 行情研习平台

《高级网页设计 I》三级项目。面向 PC 浏览器的 A 股课程网站，首页、行情列表及详情、资讯列表及详情、搜索、登录、注册和个人中心共 9 个前台页面。后台包含仪表盘及证券、资讯、用户 3 个管理页面。证券行情包含东方财富的盘后快照，财经资讯为教学模拟。

项目的首页直接以项目作者提供的《同花顺首页.html》为底稿。原有三栏和双列资讯结构接入项目行情、资讯和搜索接口，快捷入口指向实际业务页面。

## 本地运行

需要 Node.js 22+ 和 MySQL 8.0。启动 MySQL 后，复制 `backend/.env.example` 为 `backend/.env`，填入 MySQL 凭据与本地初始管理员密码 `XTX_ADMIN_PASSWORD`。数据库初始化账户需有建库和建表权限。

```powershell
cd backend
npm ci
npm run db:init
npm start
```

访问 [同花顺 Web](http://127.0.0.1:9909)。初始管理员用户名为 `xtx_admin`，密码取自本机 `XTX_ADMIN_PASSWORD`。首次激活后，重复初始化会保留当前密码。普通账户可从注册页创建。有行情的证券可从详情页选入自选，跨浏览器登录同一账号时读取服务器中的同一份清单。Windows 上若使用命名管道，可通过 `DB_SOCKET` 指定完整管道路径。

## 接口调试

启动后端后打开 [Swagger UI](http://127.0.0.1:9909/api-docs/)。在接口卡片中点击 **Try it out**、输入参数，再点击 **Execute** 查看响应状态、响应头和 JSON。行情接口的响应头也会显示 Redis 命中状态。

后台调试先执行账户模块的登录接口，从返回结果复制 data.token。点击页面顶部 **Authorize** 并粘贴该值，随后用管理员账号调试后台接口。也可以把 [OpenAPI JSON](http://127.0.0.1:9909/api-docs/openapi.json) 导入 Postman。

## 行情来源

当前快照截止 2026 年 12 月 11 日收盘，覆盖 4 个指数和 12 只股票自 2026 年 11 月 2 日起的 30 个交易日。数据来自[东方财富历史日线](https://quote.eastmoney.com/sh000001.html)，价格不复权，成交量统一换算为股。`npm run db:init` 会把本地快照写入 MySQL，已有同证券同日期的记录会保留。旧课程行情在数据库中保留，走势和涨跌计算按同类来源读取。涨跌分布与涨幅榜只统计站内样本证券。

## Redis 行情缓存

市场概况、证券列表和证券详情的查询结果可以在 Redis 中缓存 60 秒。管理员新增、修改或删除证券，以及初始化脚本导入行情后，旧缓存会失效。Redis 未配置或连接中断时，行情接口直接查询 MySQL。

本地使用 Docker Desktop 的 Linux 容器。第一次运行下面的命令，后续启动同一个容器执行 `docker start xtx-market-redis`。

```powershell
docker run -d --name xtx-market-redis -p 127.0.0.1:6389:6379 redis:7-alpine
```

在 `backend/.env` 中设置 `REDIS_URL=redis://127.0.0.1:6389`，安装后端依赖并重启项目。访问首页后用浏览器的 Network 面板查看 `/api/market/overview` 的 `X-XTX-Cache` 响应头。同一查询首次为 `MISS`，在 60 秒内再次请求为 `HIT`。回退到 MySQL 且没有写入缓存时为 `BYPASS`。

缓存按 MySQL 库名和查询参数组织。账户、会话、个人自选和管理接口的响应继续使用各自原有的数据读取方式。Redis 的运行方式见[官方 Docker 指南](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/docker/)。

## 项目结构

| 路径 | 内容 |
| --- | --- |
| `frontend/` | 原生 HTML、CSS、JS、Canvas 与本地图标 |
| `backend/` | Express 路由、控制层、MySQL 模型与初始化脚本 |
| [接口文档](backend/xtx_interface.md) | 请求方法、参数、鉴权与 JSON 示例 |
| [数据库记录](backend/xtx_database.md) | 建库、建表和种子 SQL |
| [初始化 SQL](backend/xtx_schema.sql) 和 [行情快照](backend/xtx_market_snapshot.sql) | 已选择新项目库时按此顺序导入。已有数据库使用 `npm run db:init` 升级 |
| [首页原创原型](docs/xtx_prototype.html) | 初版课程原型 |
| [提示词记录](xtx_prompt.md) | 实际用户开发指令 |

## 问财与资讯 AI 摘要

在服务端的 `backend/.env` 配置 `DEEPSEEK_API_KEY` 后重启服务，默认使用 `deepseek-flash`。登录后可以在首页打开「问财」，依据站内带来源的盘后行情和教学资讯提问，也可以在资讯详情生成 AI 摘要。

接入其他 OpenAI 兼容服务时在服务端配置 `LLM_BASE_URL`（OpenAI 兼容的 API 基址，通常以 /v1 结尾）、`LLM_API_KEY` 与 `LLM_MODEL` 后重启服务。登录后在资讯详情点击「生成 AI 摘要」，正文由后端提交给已配置的模型。服务未配置时界面提供具体状态，文章正文可继续阅读。
