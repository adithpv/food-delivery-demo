import type { RequestHandler } from 'express';

export const requestLogger: RequestHandler = (request, response, next) => {
  const startedAt = performance.now();

  response.on('finish', () => {
    console.info(
      JSON.stringify({
        level: 'info',
        method: request.method,
        route: request.originalUrl,
        statusCode: response.statusCode,
        durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
      }),
    );
  });

  next();
};
