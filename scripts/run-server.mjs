/**
 * Boot apiApp (Express) standalone — tanpa Nuxt. Buat smoke test / dev lokal:
 *   DATABASE_URL='' PGLITE_DIR=/tmp/x PORT=3999 node scripts/run-server.mjs
 */
import http from 'node:http';
import { apiApp, config } from '../src/server.js';

const server = http.createServer((req, res) => apiApp(req, res));
server.listen(config.port, () => {
   console.log(`[run-server] listening on ${config.port}`);
});
for (const sig of ['SIGTERM', 'SIGINT']) {
   process.on(sig, () => server.close(() => process.exit(0)));
}
