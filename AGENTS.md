<!-- 时间：2026-12-07 | 大模型：Codex（GPT-6） -->
# 同花顺 Web 课程项目规范

- 前端在 frontend/，使用原生 HTML、CSS、JavaScript 和 Canvas，资源按 css/、js/、fonts/、images/ 分类，全部本地加载。
- 后端在 backend/，使用 Node.js、Express、RESTful 接口及 MVC。使用 express.static 托管前端，固定端口 9909，API 统一以 /api/ 开头并允许所有来源跨域。
- 优先用 cnpm 安装后端依赖，失败后使用 npm。MySQL 连接变量 DB_USER、DB_PASSWORD、DB_HOST、DB_NAME 放在 backend/.env，排除真实配置和依赖目录。
- CSS 类名、JS 变量及函数、数据库表名和字段名以 xtx_ 开头。项目文件头按格式记录姓名、学号、日期和模型。
- 接口统一返回 code、msg、data。前端通过 console.log / console.error 记录服务端结果和异常，日志中隐藏会话令牌。
- 首页提供所有非详情页面入口。详情以 URL 参数 id 加载。每张表至少有 8 条业务样例。
- 依次追加真实开发提示至 xtx_prompt.md、接口记录至 backend/xtx_interface.md、SQL 记录至 backend/xtx_database.md。
