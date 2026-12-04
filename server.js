const WebSocket = require('ws');

const port = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port });

wss.on('connection', (ws) => {
  ws.on('message', (message) => {
    const text = message.toString();
    // Gelen hareket, blok kırma/koyma ve sohbet verilerini diğer oyunculara ilet
    wss.clients.forEach((client) => {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(text);
      }
    });
  });
});

console.log(`Sunucu ${port} portunda calisiyor...`);
