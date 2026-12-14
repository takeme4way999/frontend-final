/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import { fileURLToPath as xtx_path } from 'node:url';
import xtx_express from 'express';
import xtx_cors from 'cors';
import xtx_swagger from 'swagger-ui-dist';
import { xtx_api } from './routes/xtx_api.js';
import { xtx_fail } from './controllers/xtx_http.js';
import { xtx_openapi } from './docs/xtx_openapi.js';

export const xtx_app = xtx_express();
xtx_app.disable('x-powered-by');
xtx_app.use(xtx_cors());
xtx_app.use((xtx_req, xtx_res, xtx_next) => {
  xtx_res.set({
    'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'same-origin',
    'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'"
  });
  xtx_next();
});
xtx_app.use('/api', (xtx_req, xtx_res, xtx_next) => {
  xtx_res.set('Cache-Control','no-store');
  xtx_next();
}, xtx_express.json({limit:'96kb'}), xtx_api, () => xtx_fail(404,'接口不存在'));

xtx_app.get('/api-docs/openapi.json', (xtx_req, xtx_res) => xtx_res.json(xtx_openapi));
const xtx_swaggerAssets = xtx_swagger.getAbsoluteFSPath();
for (const xtx_asset of ['swagger-ui.css','swagger-ui-bundle.js']) {
  xtx_app.get('/api-docs/assets/' + xtx_asset,
    (xtx_req, xtx_res) => xtx_res.sendFile(xtx_asset,{root:xtx_swaggerAssets}));
}
xtx_app.use('/api-docs',xtx_express.static(xtx_path(new URL('./docs/ui/',import.meta.url))));
xtx_app.use(xtx_express.static(xtx_path(new URL('../frontend/',import.meta.url))));
xtx_app.use((xtx_req, xtx_res) => xtx_res.status(404).type('text').send('页面不存在'));

xtx_app.use((xtx_error, xtx_req, xtx_res, xtx_next) => {
  if (xtx_res.headersSent) return xtx_next(xtx_error);
  let xtx_status = xtx_error.status || 500;
  let xtx_msg = xtx_status < 500 ? xtx_error.message : '服务暂时不可用，请稍后重试';
  if (xtx_error.type === 'entity.parse.failed') xtx_msg = 'JSON 请求格式无效';
  else if (xtx_error.code === 'ER_DUP_ENTRY') {
    xtx_status = 409;
    xtx_msg = '用户名或证券代码已存在';
  } else if (xtx_error.code === 'ER_NO_REFERENCED_ROW_2') {
    xtx_status = 404;
    xtx_msg = '关联记录不存在';
  } else if (xtx_status >= 500 && xtx_error.status) xtx_msg = xtx_error.message;
  else if (xtx_status >= 500) console.error('[xtx]',xtx_error.code || xtx_error.name,xtx_error.sqlMessage || xtx_error.message);
  return xtx_res.status(xtx_status).json({code:xtx_status,msg:xtx_msg,data:null});
});

if (process.argv[1] && xtx_path(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  xtx_app.listen(9909, process.env.XTX_HOST || '127.0.0.1', () => console.log('同花顺 Web · http://127.0.0.1:9909'));
}
