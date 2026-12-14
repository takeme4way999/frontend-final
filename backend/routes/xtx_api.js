/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import xtx_express from 'express';
import * as xtx_public from '../controllers/xtx_public.js';
import * as xtx_admin from '../controllers/xtx_admin.js';
import { xtx_summary } from '../controllers/xtx_summary.js';
import { xtx_chat } from '../controllers/xtx_ai.js';
import { xtx_requireUser, xtx_requireAdmin, xtx_limit } from '../controllers/xtx_http.js';

export const xtx_api = xtx_express.Router();
xtx_api.get('/health',xtx_public.xtx_health);
xtx_api.get('/market/overview',xtx_public.xtx_overview);
xtx_api.get('/securities',xtx_public.xtx_securities);
xtx_api.get('/securities/:id',xtx_public.xtx_security);
xtx_api.get('/articles',xtx_public.xtx_articles);
xtx_api.get('/articles/:id',xtx_public.xtx_article);
xtx_api.post('/articles/:id/summary',xtx_requireUser,xtx_limit(5,60000,xtx_req => xtx_req.xtx_user.id),xtx_summary);
xtx_api.get('/search',xtx_public.xtx_search);
xtx_api.post('/ai/chat',xtx_requireUser,xtx_limit(6,60000,xtx_req => xtx_req.xtx_user.id),xtx_chat);

const xtx_authLimit = xtx_limit(30,60000);
xtx_api.post('/auth/register',xtx_authLimit,xtx_public.xtx_register);
xtx_api.post('/auth/login',xtx_authLimit,xtx_public.xtx_login);
xtx_api.get('/auth/session',xtx_requireUser,xtx_public.xtx_session);
xtx_api.post('/auth/logout',xtx_requireUser,xtx_public.xtx_logout);

xtx_api.use('/me',xtx_requireUser);
xtx_api.get('/me/watchlist',xtx_public.xtx_watchlist);
xtx_api.post('/me/watchlist',xtx_public.xtx_watchAdd);
xtx_api.delete('/me/watchlist/:id',xtx_public.xtx_watchRemove);

xtx_api.use('/admin',xtx_requireUser,xtx_requireAdmin);
xtx_api.get('/admin/stats',xtx_admin.xtx_stats);
xtx_api.get('/admin/:entity',xtx_admin.xtx_list);
xtx_api.post('/admin/:entity',xtx_admin.xtx_write);
xtx_api.put('/admin/:entity/:id',xtx_admin.xtx_write);
xtx_api.delete('/admin/:entity/:id',xtx_admin.xtx_delete);
