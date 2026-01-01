const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let waitingClient = null;

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  if (waitingClient) {
    // Pair the two clients
    socket.emit("ready", { role: "callee", peerId: waitingClient.id });
    waitingClient.emit("ready", { role: "caller", peerId: socket.id });
    waitingClient = null;
  } else {
    waitingClient = socket;
    socket.emit("waiting");
  }

  socket.on("offer", (data) => {
    socket.to(data.to).emit("offer", { offer: data.offer, from: socket.id });
  });

  socket.on("answer", (data) => {
    socket.to(data.to).emit("answer", { answer: data.answer, from: socket.id });
  });

  socket.on("ice-candidate", (data) => {
    socket
      .to(data.to)
      .emit("ice-candidate", { candidate: data.candidate, from: socket.id });
  });

  socket.on("chat message", (data) => {
    socket.to(data.to).emit("chat message", data.msg);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    if (waitingClient === socket) {
      waitingClient = null;
    }
  });
});

app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

server.listen(3001, () => {
  console.log("WebRTC server running on http://localhost:3001");
});
