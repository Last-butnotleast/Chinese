import { Router, SyncResponse } from 'spacetimedb/server';
import { app } from '../schema';

export const healthz = app.httpHandler((_ctx, _request) => {
  return new SyncResponse(
    JSON.stringify({ status: 'ok', service: 'chinese' }),
    {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store',
      },
    },
  );
});

export const httpRouter = app.httpRouter(new Router().get('/healthz', healthz));
