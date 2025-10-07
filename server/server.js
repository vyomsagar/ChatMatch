const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' }
});

const waitingQueue = [];
const rooms = new Map();

function makeRoomId(a, b) {
  return [a, b].sort().join('--');
}

function randomName() {
  const adjectives = ['Blue', 'Calm', 'Swift', 'Happy', 'Brave', 'Mysterious', 'Silent', 'Wild'];
  const animals = ['Fox', 'Tiger', 'Owl', 'Wolf', 'Bear', 'Cat', 'Hawk', 'Dolphin'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const animal = animals[Math.floor(Math.random() * animals.length)];
  const num = Math.floor(Math.random() * 100);
  return `${adj}${animal}${num}`;
}

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  socket.on('join_queue', (payload) => {
    const username = payload?.username?.trim() || randomName();
    socket.userData = { username, gender: payload?.gender || 'other', age: payload?.age || null };
    socket.userData.socketId = socket.id;

    if (waitingQueue.length === 0) {
      waitingQueue.push(socket);
      socket.emit('status', { state: 'waiting' });
      socket.emit('assigned_name', socket.userData.username);
    } else {
      const partner = waitingQueue.shift();
      const roomId = makeRoomId(socket.id, partner.id);

      rooms.set(roomId, { users: [socket.id, partner.id] });
      socket.join(roomId);
      partner.join(roomId);

      const users = {
        [socket.id]: { username: socket.userData.username },
        [partner.id]: { username: partner.userData.username }
      };

      io.to(roomId).emit('matched', { roomId, users });
    }
  });

  socket.on('send_message', ({ roomId, text }) => {
    if (!roomId) return;
    const msg = { from: socket.id, username: socket.userData?.username || 'Anonymous', text, time: Date.now() };
    io.to(roomId).emit('new_message', msg);
  });

  socket.on('leave_room', ({ roomId }) => {
    if (!roomId) return;
    socket.leave(roomId);
    const r = rooms.get(roomId);
    if (r) {
      io.to(roomId).emit('partner_left');
      rooms.delete(roomId);
    }
  });

  socket.on('disconnect', () => {
    const idx = waitingQueue.findIndex(s => s.id === socket.id);
    if (idx !== -1) waitingQueue.splice(idx, 1);

    for (const [roomId, data] of rooms) {
      if (data.users.includes(socket.id)) {
        io.to(roomId).emit('partner_left');
        rooms.delete(roomId);
        break;
      }
    }
    console.log('socket disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
