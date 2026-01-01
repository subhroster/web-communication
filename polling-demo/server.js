const express = require('express');
const app = express();
const port = 3003;

let data = { message: 'Initial message', timestamp: Date.now() };
let clients = []; // For long polling

// Update data every 5 seconds
setInterval(() => {
  data = { message: `Updated at ${new Date().toLocaleTimeString()}`, timestamp: Date.now() };
  // Notify long polling clients
  clients.forEach(res => {
    res.json(data);
  });
  clients = [];
}, 5000);

app.use(express.static('public'));
app.use(express.json());

// Short polling endpoint
app.get('/short-poll', (req, res) => {
  res.json(data);
});

// Long polling endpoint
app.get('/long-poll', (req, res) => {
  const lastTimestamp = parseInt(req.query.timestamp) || 0;
  if (data.timestamp > lastTimestamp) {
    res.json(data);
  } else {
    clients.push(res);
    // Timeout after 30 seconds
    setTimeout(() => {
      const index = clients.indexOf(res);
      if (index > -1) {
        clients.splice(index, 1);
        res.json(data);
      }
    }, 30000);
  }
});

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(port, () => {
  console.log(`Polling server running on http://localhost:${port}`);
});