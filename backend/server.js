const http = require("http");
const webSocket = require("ws");

const server = http.createServer();

const ws = new webSocket.Server({ server });

ws.on("headers", (headers) => {
  // console.log("Headers ->", headers);
});

ws.on("connection", (socket, req) => {
  const userID = req.url.slice(1);
  socket.id = userID;

  socket.send(JSON.stringify({ userID }));

  socket.on("message", (data) => {
    ws.clients.forEach((client) => {
      client.send(
        JSON.stringify({
          userID: socket.id,
          message: data.toString(),
        })
      );
    });
  });

  socket.on("close", () => {
    console.log(`One user left the group :))`);
  });

  socket.on("error", () => {
    // Error Catch ...
  });
});

server.listen(4001, () => {
  console.log("Server running on port 4001");
});
