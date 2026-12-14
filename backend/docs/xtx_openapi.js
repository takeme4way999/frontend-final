/* 时间：2026-12-14 | 大模型：Codex（GPT-6） */
const xtx_string = {type:'string'};
const xtx_integer = {type:'integer'};
const xtx_number = {type:'number'};
const xtx_enum = xtx_values => ({...xtx_string,enum:xtx_values});
const xtx_ref = xtx_name => ({$ref:'#/components/schemas/' + xtx_name});
const xtx_object = (xtx_properties,xtx_required = Object.keys(xtx_properties)) => ({
  type:'object',properties:xtx_properties,required:xtx_required
});
const xtx_array = xtx_items => ({type:'array',items:xtx_items});
const xtx_page = xtx_item => xtx_object({list:xtx_array(xtx_item),total:xtx_integer,page:xtx_integer,size:xtx_integer});
const xtx_json = xtx_schema => ({'application/json':{schema:xtx_schema}});
const xtx_bearer = [{bearerAuth:[]}];
const xtx_null = {type:'object',nullable:true,example:null};
const xtx_date = {...xtx_string,format:'date',example:'2026-12-11'};
const xtx_datetime = {...xtx_string,example:'2026-12-11 16:00:00'};
const xtx_id = {...xtx_integer,minimum:1,maximum:4294967295};
const xtx_code = {...xtx_string,pattern:'^\\d{6}$',example:'300750'};
const xtx_role = xtx_enum(['user','admin']);
const xtx_type = xtx_enum(['stock','index']);
const xtx_categories = ['market','industry','announcement','flash'];
const xtx_category = xtx_enum(xtx_categories);
const xtx_username = {...xtx_string,minLength:3,maxLength:24,description:'支持中文、英文字母、数字和下划线。'};
const xtx_password = {...xtx_string,format:'password',writeOnly:true,minLength:8,maxLength:72,
  description:'包含英文字母和数字。'};
const xtx_source = {
  ...xtx_enum(['eastmoney','sample','manual',null]),nullable:true,
  description:'东方财富盘后快照、教学模拟、后台录入。缺少行情时为 null。'
};
const xtx_prices = {open:xtx_number,high:xtx_number,low:xtx_number,close:xtx_number,volume:{...xtx_integer,minimum:0}};
const xtx_quote = {date:xtx_date,...xtx_prices,quoteSource:xtx_source};
const xtx_quoteSummary = {
  date:{...xtx_date,nullable:true},
  ...Object.fromEntries(Object.entries(xtx_prices).map(([xtx_key,xtx_schema])=>[xtx_key,{...xtx_schema,nullable:true}])),
  quoteSource:xtx_source,
  change:{...xtx_number,nullable:true},changePercent:{...xtx_number,nullable:true}
};
const xtx_securityFields = {code:xtx_code,name:{...xtx_string,minLength:1,maxLength:60},type:xtx_type};
const xtx_articleFields = {
  title:{...xtx_string,minLength:2,maxLength:140},
  category:xtx_category,
  excerpt:{...xtx_string,minLength:2,maxLength:360},
  source:{...xtx_string,minLength:2,maxLength:80},
  publishedAt:xtx_datetime
};
const xtx_articleBody = {...xtx_string,minLength:2,maxLength:12000};
const xtx_account = {id:xtx_id,username:xtx_username,role:xtx_role};
const xtx_userInput = {username:xtx_username,role:xtx_role,password:xtx_password};
const xtx_schemas = {
  Error:xtx_object({code:xtx_integer,msg:xtx_string,data:xtx_null}),
  Credentials:xtx_object({username:xtx_username,password:xtx_password}),
  Account:xtx_object(xtx_account),
  User:xtx_object({...xtx_account,createdAt:xtx_datetime}),
  Session:xtx_object({
    user:xtx_ref('User'),
    token:{...xtx_string,pattern:'^[0-9a-f]{64}$',description:'七天有效的不透明会话令牌。'}
  }),
  AdminUserCreate:xtx_object(xtx_userInput),
  AdminUserUpdate:xtx_object(xtx_userInput,['username','role']),
  Security:xtx_object({id:xtx_id,...xtx_securityFields}),
  Quote:xtx_object(xtx_quote),
  SecurityQuote:xtx_object({id:xtx_id,...xtx_securityFields,...xtx_quoteSummary}),
  SecurityDetail:xtx_object({id:xtx_id,...xtx_securityFields,...xtx_quoteSummary,history:xtx_array(xtx_ref('Quote'))}),
  SecurityInput:xtx_object({
    ...xtx_securityFields,
    quote:{
      ...xtx_object({date:xtx_date,...xtx_prices}),
      description:'可选，按证券和日期添加或覆盖日线。价格为正数，最多两位小数，最高价和最低价须覆盖开盘与收盘价。'
    }
  },['code','name','type']),
  Overview:xtx_object({
    date:{...xtx_date,nullable:true},simulated:{type:'boolean'},
    indices:xtx_array(xtx_ref('SecurityDetail')),
    breadth:xtx_object({sampled:xtx_integer,rising:xtx_integer,flat:xtx_integer,falling:xtx_integer})
  }),
  Article:xtx_object({id:xtx_id,...xtx_articleFields}),
  ArticleDetail:xtx_object({id:xtx_id,...xtx_articleFields,body:xtx_articleBody}),
  ArticleInput:xtx_object({...xtx_articleFields,body:xtx_articleBody}),
  SearchResult:xtx_object({
    id:xtx_id,kind:xtx_enum(['securities','articles']),title:xtx_string,
    code:{...xtx_code,nullable:true},category:xtx_string,excerpt:xtx_string
  }),
  WatchlistItem:xtx_object({id:xtx_id,...xtx_securityFields,...xtx_quoteSummary,addedAt:xtx_datetime}),
  Watchlist:xtx_object({list:xtx_array(xtx_ref('WatchlistItem')),total:xtx_integer}),
  WatchlistChange:xtx_object({securityId:{...xtx_id,example:6}}),
  AdminStats:xtx_object({
    totals:xtx_object({securities:xtx_integer,articles:xtx_integer,users:xtx_integer,watchlists:xtx_integer}),
    categories:xtx_array(xtx_object({category:xtx_category,count:xtx_integer}))
  }),
  ChatInput:xtx_object({
    message:{...xtx_string,minLength:1,maxLength:500},
    history:{
      ...xtx_array(xtx_object({role:xtx_enum(['user','assistant']),content:{...xtx_string,minLength:1,maxLength:2000}})),
      maxItems:8,description:'最多四轮完整历史，user 和 assistant 交替。用户消息最多 500 字。'
    }
  },['message'])
};

const xtx_query = (xtx_name,xtx_schema,xtx_description,xtx_required = false) => ({
  name:xtx_name,in:'query',required:xtx_required,schema:xtx_schema,description:xtx_description
});
const xtx_paging = [
  xtx_query('page',{...xtx_integer,minimum:1,maximum:100000,default:1},'页码'),
  xtx_query('size',{...xtx_integer,minimum:1,maximum:50,default:10},'每页条数')
];
const xtx_pathId = {name:'id',in:'path',required:true,description:'记录 ID',schema:xtx_id};
const xtx_errorLabels = {
  400:'请求参数无效',401:'登录凭据或会话无效',403:'需要管理员权限',404:'记录不存在',
  409:'记录冲突或管理规则限制',429:'请求过于频繁',500:'服务暂时不可用',
  502:'模型调用失败',503:'模型未配置或服务繁忙',504:'模型响应超时'
};
const xtx_cacheHeader = {
  description:'HIT 表示 Redis 命中，MISS 表示查询 MySQL 后填充缓存，BYPASS 表示直接返回 MySQL 结果。',
  schema:xtx_enum(['HIT','MISS','BYPASS'])
};

function xtx_operation(xtx_options) {
  const {
    tag:xtx_tag,summary:xtx_summary,description:xtx_description,parameters:xtx_parameters,
    input:xtx_input,example:xtx_example,data:xtx_data,created:xtx_created,auth:xtx_auth,
    admin:xtx_admin,cache:xtx_cache,errors:xtx_errors = []
  } = xtx_options;
  const xtx_success = {
    description:xtx_created ? '已创建' : '请求成功',
    content:xtx_json(xtx_object({code:{...xtx_integer,example:0},msg:xtx_string,data:xtx_data}))
  };
  if (xtx_cache) xtx_success.headers = {'X-XTX-Cache':xtx_cacheHeader};
  const xtx_responses = {[xtx_created ? 201 : 200]:xtx_success};
  for (const xtx_status of [...(xtx_auth || xtx_admin ? [401] : []),...(xtx_admin ? [403] : []),...xtx_errors,500]) {
    xtx_responses[xtx_status] = {description:xtx_errorLabels[xtx_status],content:xtx_json(xtx_ref('Error'))};
  }
  const xtx_result = {tags:[xtx_tag],summary:xtx_summary,responses:xtx_responses};
  if (xtx_description) xtx_result.description = xtx_description;
  if (xtx_parameters) xtx_result.parameters = xtx_parameters;
  if (xtx_auth || xtx_admin) xtx_result.security = xtx_bearer;
  if (xtx_input) {
    xtx_result.requestBody = {required:true,content:xtx_json(xtx_input)};
    if (xtx_example) xtx_result.requestBody.content['application/json'].example = xtx_example;
  }
  return xtx_result;
}

const xtx_authExample = {username:'填写用户名',password:'<YOUR_PASSWORD>'};
const xtx_paths = {
  '/health':{get:xtx_operation({
    tag:'系统',summary:'检查后端和 MySQL',data:xtx_object({database:xtx_enum(['mysql']),status:xtx_enum(['ready'])})
  })},
  '/market/overview':{get:xtx_operation({
    tag:'行情',summary:'市场概况',data:xtx_ref('Overview'),cache:true,
    description:'返回主要指数、最近 20 条日线和站内样本的涨跌分布。'
  })},
  '/securities':{get:xtx_operation({
    tag:'行情',summary:'证券列表',data:xtx_page(xtx_ref('SecurityQuote')),cache:true,errors:[400],
    parameters:[
      xtx_query('type',{...xtx_enum(['all','stock','index']),default:'all'},'证券类型'),
      xtx_query('sort',{...xtx_enum(['code','up','down','volume']),default:'code'},'按代码、涨幅降序、涨幅升序或成交量降序'),
      ...xtx_paging
    ]
  })},
  '/securities/{id}':{get:xtx_operation({
    tag:'行情',summary:'证券详情与历史行情',data:xtx_ref('SecurityDetail'),cache:true,errors:[400,404],
    parameters:[
      {...xtx_pathId,example:6},
      xtx_query('range',{...xtx_enum(['5','20','all']),default:'20'},'历史区间。all 最多返回最近 500 条。')
    ]
  })},
  '/articles':{get:xtx_operation({
    tag:'资讯',summary:'资讯列表',data:xtx_page(xtx_ref('Article')),errors:[400],
    parameters:[xtx_query('category',{...xtx_enum(['all','editorial',...xtx_categories]),default:'all'},
      '资讯分类。editorial 包含除快讯外的栏目。'),...xtx_paging]
  })},
  '/articles/{id}':{get:xtx_operation({
    tag:'资讯',summary:'资讯详情',parameters:[{...xtx_pathId,example:1}],data:xtx_ref('ArticleDetail'),errors:[400,404]
  })},
  '/search':{get:xtx_operation({
    tag:'行情',summary:'搜索证券或资讯',data:xtx_page(xtx_ref('SearchResult')),errors:[400],
    parameters:[
      {...xtx_query('q',{...xtx_string,minLength:1,maxLength:80},'关键词',true),example:'宁德时代'},
      xtx_query('type',{...xtx_enum(['all','securities','articles']),default:'all'},'结果类型'),...xtx_paging
    ]
  })},
  '/auth/register':{post:xtx_operation({
    tag:'账户',summary:'注册普通账户',input:xtx_ref('Credentials'),example:{username:'swagger_demo',password:'<YOUR_PASSWORD>'},
    data:xtx_ref('Account'),created:true,errors:[400,409,429]
  })},
  '/auth/login':{post:xtx_operation({
    tag:'账户',summary:'登录并获取 Token',input:xtx_ref('Credentials'),example:xtx_authExample,
    data:xtx_ref('Session'),errors:[400,401,429],
    description:'使用自己的项目账号和密码登录。复制响应中的 data.token，点击页面顶部 Authorize 后粘贴纯 Token。'
  })},
  '/auth/session':{get:xtx_operation({tag:'账户',summary:'查看当前登录用户',data:xtx_ref('User'),auth:true})},
  '/auth/logout':{post:xtx_operation({tag:'账户',summary:'注销当前会话',data:xtx_null,auth:true})},
  '/me/watchlist':{
    get:xtx_operation({tag:'自选',summary:'查看当前用户自选',data:xtx_ref('Watchlist'),auth:true}),
    post:xtx_operation({
      tag:'自选',summary:'添加自选证券',input:xtx_ref('WatchlistChange'),data:xtx_ref('WatchlistChange'),
      auth:true,errors:[400,404]
    })
  },
  '/me/watchlist/{id}':{delete:xtx_operation({
    tag:'自选',summary:'移出自选证券',description:'传入证券 ID。证券已不在清单中时同样返回成功。',
    parameters:[xtx_pathId],data:xtx_ref('WatchlistChange'),auth:true,errors:[400]
  })},
  '/ai/chat':{post:xtx_operation({
    tag:'AI',summary:'问财对话',auth:true,input:xtx_ref('ChatInput'),
    example:{message:'本站三大指数最近一次收盘的表现如何？',history:[]},
    description:'请求会提交给已配置的模型服务，每个账户每分钟最多 6 次。',
    data:xtx_object({reply:xtx_string,model:xtx_string}),errors:[400,429,502,503,504]
  })},
  '/articles/{id}/summary':{post:xtx_operation({
    tag:'AI',summary:'生成资讯摘要',parameters:[{...xtx_pathId,example:1}],auth:true,
    description:'后端按 ID 读取资讯正文并调用模型，每个账户每分钟最多 5 次。',
    data:xtx_object({summary:xtx_string,model:xtx_string}),errors:[400,404,429,502,503,504]
  })},
  '/admin/stats':{get:xtx_operation({tag:'后台',summary:'仪表盘统计',data:xtx_ref('AdminStats'),admin:true})}
};

const xtx_entities = [
  {path:'securities',name:'证券',schema:'Security',input:'SecurityInput',
    description:'quote 可选，按交易日添加或覆盖一条日线。',
    example:{code:'990901',name:'课程测试证券',type:'stock'}},
  {path:'articles',name:'资讯',schema:'ArticleDetail',input:'ArticleInput',
    example:{title:'课程测试资讯',category:'market',excerpt:'课程示例摘要',body:'这是一条用于测试接口的资讯。',
      source:'课程编辑',publishedAt:'2026-12-11 16:00:00'}},
  {path:'users',name:'用户',schema:'User',input:'AdminUserCreate',update:'AdminUserUpdate',
    description:'编辑时省略 password 可保留当前密码。修改密码会注销该账户的现有会话。',
    example:{username:'swagger_demo',role:'user',password:'<YOUR_PASSWORD>'},updateExample:{username:'swagger_demo',role:'user'}}
];
for (const xtx_entity of xtx_entities) {
  const xtx_path = '/admin/' + xtx_entity.path;
  const xtx_data = xtx_ref(xtx_entity.schema);
  const xtx_admin = {tag:'后台',admin:true};
  xtx_paths[xtx_path] = {
    get:xtx_operation({...xtx_admin,summary:'查询' + xtx_entity.name,
      parameters:[xtx_query('q',{...xtx_string,maxLength:80},'搜索词'),...xtx_paging],
      data:xtx_page(xtx_data),errors:[400]}),
    post:xtx_operation({...xtx_admin,summary:'新增' + xtx_entity.name,created:true,
      input:xtx_ref(xtx_entity.input),example:xtx_entity.example,data:xtx_data,errors:[400,409]})
  };
  xtx_paths[xtx_path + '/{id}'] = {
    put:xtx_operation({...xtx_admin,summary:'编辑' + xtx_entity.name,parameters:[xtx_pathId],
      description:xtx_entity.description,input:xtx_ref(xtx_entity.update || xtx_entity.input),
      example:xtx_entity.updateExample || xtx_entity.example,data:xtx_data,errors:[400,404,409]}),
    delete:xtx_operation({...xtx_admin,summary:'删除' + xtx_entity.name,parameters:[xtx_pathId],
      data:xtx_object({id:xtx_id}),errors:xtx_entity.path === 'users' ? [400,404,409] : [400,404]})
  };
}

export const xtx_openapi = {
  openapi:'3.0.3',
  info:{
    title:'同花顺 Web 接口文档',version:'1.0.0',
    description:'公开接口可直接试调。需要登录时，先打开「账户 → 登录并获取 Token」，再通过 **Authorize** 填入响应中的 data.token。后台操作需要管理员账户。'
  },
  servers:[{url:'/api',description:'当前后端'}],
  tags:['系统','行情','资讯','账户','自选','AI','后台'].map(xtx_name=>({name:xtx_name})),
  paths:xtx_paths,
  components:{
    securitySchemes:{bearerAuth:{type:'http',scheme:'bearer',description:'粘贴登录响应中的 data.token，Swagger 会自动添加 Bearer 前缀。'}},
    schemas:xtx_schemas
  }
};
