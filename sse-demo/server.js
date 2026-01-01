const express = require("express");
const app = express();
const port = 3002;

app.use(express.static("public"));

app.get("/events", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Cache-Control",
  });

  // Send a message every 2 seconds
  const interval = setInterval(() => {
    const data = `data: Server time: ${new Date().toLocaleTimeString()}\n\n`;
    res.write(data);
  }, 2000);

  // Clean up on client disconnect
  req.on("close", () => {
    clearInterval(interval);
    res.end();
  });
});

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

app.listen(port, () => {
  console.log(`SSE server running on http://localhost:${port}`);
});
