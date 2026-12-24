import { ADMIN_COOKIE_NAME, readAdminSession } from '../middlewares/auth.middleware.js';
import { Server } from 'socket.io';

let ioInstance = null;

function parseCookies(cookieHeader = '') {
  return cookieHeader.split(';').reduce((acc, part) => {
    const [k, ...v] = part.trim().split('=');
    if (k) acc[k] = decodeURIComponent(v.join('='));
    return acc;
  }, {});
}

export function initSocket(httpServer, corsOriginChecker) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: corsOriginChecker,
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie || '');
      const token = cookies[ADMIN_COOKIE_NAME];
      if (!token) return next(new Error('Unauthorized'));
      socket.admin = readAdminSession(token);
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join('admin-room');
  });

  return ioInstance;
}

export function emitToAdmins(event, payload) {
  if (ioInstance) {
    ioInstance.to('admin-room').emit(event, payload);
  }
}
