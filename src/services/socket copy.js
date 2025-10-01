// JSport Chat\frontend_final\src\services\socket.js
import openSocket from "socket.io-client";
import { isObject } from "lodash";

export function socketConnection(params) {
  let userId = null;
  if (localStorage.getItem("userId")) {
    userId = localStorage.getItem("userId");
  }

  // Determine the Socket.IO path based on the environment
  const isProduction = process.env.NODE_ENV === "production";
  const socketPath = isProduction
    ? "/programas/backendjsport/socket.io" // Server path
    : "/socket.io"; // Local development path

  const socket = openSocket(process.env.REACT_APP_BACKEND_URL, {
    transports: ["websocket", "polling"], // Remove flashsocket (outdated)
    pingTimeout: 18000,
    pingInterval: 18000,
    path: socketPath,
    query: isObject(params) ? { ...params, userId } : { userId: params.userId },
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    randomizationFactor: 0.5,
    autoConnect: true,
  });

  // Debugging logs
  socket.on("connect", () => {
    console.log("Socket.IO connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket.IO connection error:", error);
  });

  socket.on("disconnect", (reason) => {
    console.log("Socket.IO disconnected:", reason);
  });

  socket.on("reconnect", (attempt) => {
    console.log("Socket.IO reconnected after attempt:", attempt);
  });

  // Log all incoming socket events and refresh on specific events
  socket.onAny((event, ...args) => {
    console.log(`Socket.IO received event: ${event}`, args);
    if (event === "whatsappSession" || event === "company-1-whatsappSession") {
      window.location.reload(false);
    }
  });

  return socket;
}