import http from 'node:http';
import app, { corsOriginChecker, ensureDatabase } from './index.js';
import { initSocket } from './config/socket.js';
import { missingConfiguration } from './config/runtime.js';

if (missingConfiguration().length) process.exit(1);
await ensureDatabase();
const port = Number(process.env.PORT) || 9000;
const server = http.createServer(app);
initSocket(server, corsOriginChecker);
server.listen(port, () => console.log(`[Server] Listening on http://localhost:${port}`));
