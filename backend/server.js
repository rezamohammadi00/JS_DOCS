const http = require("http");
const webSocket = require("ws"); //require:  npm i ws

const server = http.createServer();

const ws = new webSocket.Server({ server });

/*
  The "headers" event is triggered during the WebSocket handshake process.
  It provides access to the HTTP response headers that the server sends back
  before the WebSocket connection is fully established.
*/
ws.on("headers", (headers, request) => {
  /*
    headers:
    - An array of raw HTTP headers sent by the server during the connection upgrade.
    - This event fires before the WebSocket connection is fully established.
    
    Example (headers):
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      "Sec-WebSocket-Accept: qb+pO6PUsJWiMJ8P0FEeb8rGqEo="
    ]
  */
  //  ----------------------------------------
  /*
    request:
    - A Node.js http.IncomingMessage object representing the server’s handshake response.
    - Useful for accessing parsed headers, status code, status message, and HTTP version.
    - Docs: https://nodejs.org/api/http.html#class-httpincomingmessage
    
    Example (request):
    {
      statusCode: 101,
      statusMessage: "Switching Protocols",
      httpVersion: "1.1",
      headers: {
        upgrade: "websocket",
        connection: "Upgrade",
        "sec-websocket-accept": "qb+pO6PUsJWiMJ8P0FEeb8rGqEo="
      },
      rawHeaders: [
        "Upgrade", "websocket",
        "Connection", "Upgrade",
        "Sec-WebSocket-Accept", "qb+pO6PUsJWiMJ8P0FEeb8rGqEo="
      ]
    }
  */
  //  -----------------------
  /*
    ✅ In short:
    Use this event for debugging, logging, or extracting metadata/cookies
    during the handshake. Not usually needed for day-to-day app logic.
  */
});

//The connection event is triggered whenever a client successfully connects to the WebSocket server.
ws.on("connection", (socket, req) => {
  // socket → Represents the individual WebSocket connection with the client.is only accessible on the server side.You can attach data to it (socket.id, socket.username, etc.) to track clients.Each time a client connects, a new socket object is created for that client.
  // req → A object(Node.js http.IncomingMessage) containing details about the handshake request (e.g., headers, URL, client IP).
  const userID = req.url.slice(1); // Extract a userID from the request URL (e.g., ws://server.com/123 → "123")
  socket.id = userID; //Assigns the extracted userID to the socket for tracking. ->  {...socket,id:userID}

  //socket.send("STRING"): uses to send message to to the connected client not all clients
  socket.send(JSON.stringify({ userID })); //Immediately sends a welcome message (with the user’s ID) back to the connected client.

  // Listen for incoming messages from this client
  socket.on("message", (data) => {
    // Broadcast the message to all connected clients
    ws.clients.forEach((client) => {
      client.send(
        JSON.stringify({
          userID: socket.id,
          message: data.toString(),
        })
      );
    });
  });

  // Handle client disconnection
  socket.on("close", () => {
    console.log(`One user left the group :))`);
  });

  // Handle connection errors (e.g., network failures)
  socket.on("error", () => {
    // Error Catch ...
  });
});

server.listen(4001, () => {
  console.log("Server running on port 4001");
});
