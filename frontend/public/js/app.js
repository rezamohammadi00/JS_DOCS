const username = prompt("Enter your username ...");

// -----------------------------------------------------------------------------------
// Create a new WebSocket connection to the server
// In browsers → WebSocket is built-in (no need for extra packages like 'ws')
const socket = new WebSocket(`ws://localhost:4001/${username}`); //must create one connecttion to websocket api
/*
  Create a WebSocket connection to the server
  Important: Each call to `new WebSocket(...)` creates a **single connection** to the WebSocket server.
  You should usually have **only one WebSocket connection per client** for a given server endpoint.
  Multiple connections may work, but each consumes resources and may cause duplicated message
*/
// ---------------------------------------------------------------------------------

let userID = null;

const input = document.querySelector(".write-message");
const chat = document.querySelector(".messages-chat");

// Fired when the WebSocket connection to the server is successfully established
socket.addEventListener("open", () => {
  input.addEventListener("keydown", (event) => {
    if (event.keyCode === 13) {
      if (event.target.value.trim()) {
        socket.send(event.target.value.trim()); // Send the typed message to the server ("stirng" type)
        input.value = "";
      }
    }
  });

  // Fired whenever a message is received from the server
  socket.addEventListener("message", (event) => {
    //console.log(event)
    /*
    `event` is a MessageEvent object
    Properties include:
      - event.data: The actual message payload sent by the server (string, JSON, Blob, etc.)
      - event.origin: The origin of the message (useful in cross-origin messaging)
      - event.lastEventId: ID of the last event (if using server-sent events)
      - event.source: Reference to the window or worker that sent the message (usually null in WebSocket)
    */

    const data = JSON.parse(event.data); //event.data : The message payload (stringified JSON, plain text, etc.)
    if (data.message) {
      chat.insertAdjacentHTML(
        "beforeend",
        `
        ${
          data.userID === userID
            ? `
                <div class="message">
                  <div class="response">
                    <p class="text">${data.message}</p>
                  </div>
                </div>`
            : `
                <div class="message">
                  <p class="text">${data.message}</p>
                </div>`
        }
        `
      );
    } else {
      userID = data.userID;
    }
  });

  // Fired when the connection is closed (e.g., server stopped or client disconnected)
  socket.addEventListener("close", () => {
    // Handle cleanup (e.g., show "Disconnected" status
  });

  // Fired when there is a connection error (network issue, server down, etc.)
  socket.addEventListener("error", () => {
    // Handle connection errors here
  });
});
