const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const express = require("express");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.resolve("./public")));

app.get("/", (req, res) => {
  res.sendFile(path.resolve("./public/index.html"));
});

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Save username when joining
  socket.on("join", (username) => {
    socket.username = username || "Anonymous";
    socket.broadcast.emit("msg", { user: "System", text: `${socket.username} joined the chat` });
  });

  // Handle messages
  socket.on("userMsg", (message) => {
    io.emit("msg", { user: socket.username || "Anonymous", text: message });
  });

  // When user leaves
  socket.on("disconnect", () => {
    if (socket.username) {
      io.emit("msg", { user: "System", text: `${socket.username} left the chat` });
    }
  });
});

server.listen(9000, () => console.log(`Server Started at http://localhost:9000`));
