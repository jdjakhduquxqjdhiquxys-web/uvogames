const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const players = {};

io.on('connection', (socket) => {
  console.log('Bir oyuncu bağlandı:', socket.id);

  // Oyuncu oyuna katıldığında
  socket.on('join', (data) => {
    players[socket.id] = { id: socket.id, ...data };
    // Mevcut oyuncuları yeni gelen oyuncuya gönder
    socket.emit('current_players', players);
    // Diğer oyunculara yeni katılanı bildir
    socket.broadcast.emit('player_joined', { id: socket.id, ...data });
  });

  // Oyuncu hareket ettiğinde
  socket.on('player_move', (data) => {
    if (players[socket.id]) {
      players[socket.id].x = data.x;
      players[socket.id].y = data.y;
      players[socket.id].z = data.z;
      players[socket.id].yaw = data.yaw;
      players[socket.id].pitch = data.pitch;
      socket.broadcast.emit('player_moved', { id: socket.id, ...data });
    }
  });

  // Blok kırıldığında veya konulduğunda
  socket.on('block_change', (data) => {
    socket.broadcast.emit('block_change', data);
  });

  // Sohbet mesajı gönderildiğinde
  socket.on('chat_message', (data) => {
    const player = players[socket.id];
    if (player) {
      io.emit('chat_message', { name: player.name || 'Steve', text: data.text });
    }
  });

  // Oyuncu çıktığında
  socket.on('disconnect', () => {
    console.log('Oyuncu ayrıldı:', socket.id);
    delete players[socket.id];
    io.emit('player_left', socket.id);
  });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda calisiyor...`);
});
