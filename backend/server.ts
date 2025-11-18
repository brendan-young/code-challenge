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

  socket.on('register', (userId) => {
    // store userId -> socket.id mapping
    console.log('User ID: ', userId);
    users.set(userId, socket.id);
  });

  socket.on('connect_request', (targetId) => {
    // if targetId exists, emit "incoming_call" to target
    console.log('Target ID: ', targetId);

    const targetSocketId = users.get(targetId);

    if (!targetSocketId) {
      socket.emit('user_not_found');
      return;
    }

    io.to(targetSocketId).emit('start_chat', targetId);
    socket.emit('start_chat', targetId);
    console.log(`Chat started between ${socket.id} and ${targetSocketId}`);
  });

  socket.on('send_message', ({ targetId, message }) => {
    console.log({ targetId, message });

    const targetSocketId = users.get(targetId);
    if (!targetSocketId) {
      socket.emit('user_not_found');
      return;
    }

    io.to(targetSocketId).emit('receive_message', { sender: 'other', text: message });
  });

  socket.on('disconnect', () => {
    // clean up mappings
    io.emit('chat_ended');
  });
});

httpServer.listen(CONFIG.PORT, () => {
  console.log(`Server listening on *:${CONFIG.PORT} 🚀`);
});
