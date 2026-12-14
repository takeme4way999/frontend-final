/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import {xtx_shell} from './xtx_shared.js';
import {xtx_home} from './xtx_home.js';
import {xtx_marketPage} from './xtx_market.js';
import {xtx_listPage,xtx_stockDetail,xtx_newsDetail,xtx_authPage,xtx_profile} from './xtx_pages.js';
import {xtx_adminPage} from './xtx_admin.js';

xtx_shell();
const xtx_page = document.body.dataset.page;
const xtx_handlers = {
  home:xtx_home, market:xtx_marketPage, news:xtx_listPage, search:xtx_listPage,
  stock_detail:xtx_stockDetail, news_detail:xtx_newsDetail, login:xtx_authPage,
  register:xtx_authPage, profile:xtx_profile, admin:xtx_adminPage,
  admin_securities:xtx_adminPage, admin_articles:xtx_adminPage, admin_users:xtx_adminPage
};
Promise.resolve(xtx_handlers[xtx_page]?.(xtx_page)).catch(xtx_error => console.error('[xtx] 页面加载失败',xtx_error));
