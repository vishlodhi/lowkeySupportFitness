import http from 'node:http';
import { ENV } from './config/env.js';
import { ensureDb } from './models/index.js';
import { handleApiRequest } from './routes/apiRouter.js';

const server = http.createServer(handleApiRequest);

ensureDb()
  .catch((err) => {
    console.warn('Database initialization warning:', err.message);
  })
  .finally(() => {
    server.listen(ENV.PORT, () => {
      console.log(`LowKey Support Fitness API listening on http://localhost:${ENV.PORT}`);
    });
  });
