import http from 'node:http';
import { ENV } from './config/env.js';
import { ensureDb } from './models/index.js';
import { handleApiRequest } from './routes/apiRouter.js';

const server = http.createServer(handleApiRequest);

ensureDb()
  .then(() => {
    server.listen(ENV.PORT, () => {
      console.log(`LowKey Support Fitness API listening on http://localhost:${ENV.PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database initialization failed:', err.message);
    process.exit(1);
  });
