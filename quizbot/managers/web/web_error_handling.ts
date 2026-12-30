'use strict';

//웹 API 핸들러에서 난 에러 처리.
//Express 4는 async 핸들러가 reject돼도 잡아주지 않는다. 그대로 두면 응답이 영영 안 가서 브라우저가 계속 기다린다.

const logger = require('../../../utility/logger.js')('WebExpressApp');

/** app 또는 router에 등록하는 모든 라우트의 async 에러를 에러 핸들러로 넘긴다. 라우트를 등록하기 전에 호출해야 한다 */
exports.forwardAsyncErrors = (router: any): any =>
{
  for(const method of ['get', 'post', 'put', 'delete'])
  {
    const register = router[method].bind(router);
    router[method] = (path: any, ...handlers: any[]) => register(path, ...handlers.map((handler) =>
      (req: any, res: any, next: any) => Promise.resolve(handler(req, res, next)).catch(next)
    ));
  }

  return router;
};

/** 모든 라우트 뒤에 등록하는 에러 핸들러 */
exports.handleError = (err: any, req: any, res: any, next: any): void =>
{
  if(res.headersSent || err.status !== undefined) //이미 응답 중이거나, 잘못된 JSON 요청처럼 express가 상태 코드를 정해둔 에러
  {
    next(err);
    return;
  }

  logger.error(`Web API error occurred! ${req.method} ${req.path}, err: ${err.stack ?? err}`);
  res.status(500).json({ error: 'internal_error' });
};
