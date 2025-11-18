import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as IOServer } from 'socket.io';

import CONFIG from './config';

const app = express();
const router = express.Router();

const httpServer = http.createServer(http);
const io = new IOServer(httpServer);

app.use(router);
app.use(cors({ origin: '*' }));

const users = new Map<string, string>();

io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  // setting userId
  socket.on('register', (userId) => {
    console.log('User ID: ', userId);
    users.set(userId, socket.id);
  });

  // setting ID of target
  socket.on('connect_request', (targetId) => {
    const targetSocketId = users.get(targetId);
    if (!targetSocketId) {
      socket.emit('user_not_found');
      return;
    }

    // find the requesting user's ID
    const requesterId = [...users.entries()].find(([, id]) => id === socket.id)?.[0];

    if (!requesterId) return;

    // send reciprocal start_chat messages
    io.to(targetSocketId).emit('start_chat', requesterId);
    socket.emit('start_chat', targetId);
  });

  socket.on('send_message', ({ targetId, message }) => {
    const targetSocketId = users.get(targetId);
    if (!targetSocketId) {
      socket.emit('user_not_found');
      return;
    }

    io.to(targetSocketId).emit('receive_message', { sender: 'other', text: message });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);

    // Find which userId this socket belonged to
    let disconnectedUserId: string | undefined;
    for (const [userId, id] of users.entries()) {
      if (id === socket.id) {
        disconnectedUserId = userId;
        users.delete(userId);
        break;
      }
    }

    // If we know who disconnected, tell everyone trying to reach them
    if (disconnectedUserId) {
      console.log(`${disconnectedUserId} disconnected`);
      io.emit('chat_ended', { userId: disconnectedUserId });
    }
  });
});

httpServer.listen(CONFIG.PORT, () => {
  console.log(`Server listening on *:${CONFIG.PORT} 🚀`);
});
