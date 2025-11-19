import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as IOServer } from 'socket.io';

import CONFIG from './config';

const app = express();
const router = express.Router();

const httpServer = http.createServer(app);
const io = new IOServer(httpServer);

app.use(router);
app.use(cors({ origin: '*' }));

const users = new Map<string, string>();
const busyUsers = new Set<string>();

io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  // setting userId
  socket.on('register', (userId) => {
    for (const [key, value] of users.entries()) {
      if (key === userId) users.delete(key);
    }
    socket.data.userId = userId;
    users.set(userId, socket.id);
  });

  // setting ID of target
  socket.on('connect_request', (targetId) => {
    const targetSocketId = users.get(targetId);
    if (!targetSocketId) {
      socket.emit('user_not_found');
      return;
    }

    if (busyUsers.has(targetId)) {
      socket.emit('user_busy');
      return;
    }

    // find the requesting user's ID
    const requesterId = socket.data.userId;

    if (!requesterId) return;

    busyUsers.add(requesterId);
    busyUsers.add(targetId);

    // send reciprocal start_chat messages
    io.to(targetSocketId).emit('start_chat', requesterId);
    socket.emit('start_chat', targetId);
  });

  // send message to target
  socket.on('send_message', ({ targetId, message }) => {
    const targetSocketId = users.get(targetId);
    if (!targetSocketId) {
      socket.emit('user_not_found');
      return;
    }

    // target receive message
    io.to(targetSocketId).emit('receive_message', { sender: 'other', text: message });
  });

  // disconnect socket by userId id
  socket.on('disconnect', () => {
    const userId = socket.data.userId;

    if (userId) {
      busyUsers.delete(userId);
      users.delete(userId);
      io.emit('chat_ended', { userId });
    }
  });
});

httpServer.listen(CONFIG.PORT, () => {
  console.log(`Server listening on *:${CONFIG.PORT} 🚀`);
});
