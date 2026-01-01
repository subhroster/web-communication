const WebSocket = require("ws");
const express = require("express");
const http = require("http");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let clientId = 0;

app.use(express.static("public")); // Serve static files from public directory

wss.on("connection", (ws) => {
  ws.id = ++clientId;
  console.log("A client connected:", ws.id);

  ws.on("message", (message) => {
    const msg = message.toString();
    console.log("Received from client", ws.id + ":", msg);
    // Broadcast the message to all connected clients
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(`Client ${ws.id}: ${msg}`);
      }
    });
  });

  ws.on("close", () => {
    console.log("Client", ws.id, "disconnected");
  });
});

server.listen(8080, () => {
  console.log("Server running on http://localhost:8080");
});
