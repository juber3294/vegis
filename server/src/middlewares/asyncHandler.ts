import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';

export const asyncHandler =
  <P = ParamsDictionary, ResBody = unknown, ReqBody = unknown>(
    handler: RequestHandler<P, ResBody, ReqBody>,
  ): RequestHandler<P, ResBody, ReqBody> =>
  (req: Request<P, ResBody, ReqBody>, res: Response<ResBody>, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
