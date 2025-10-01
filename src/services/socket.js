import openSocket from "socket.io-client";
import { isObject } from "lodash";

export function socketConnection(params) {
  let userId = null;
  if (localStorage.getItem("userId")) {
    userId = localStorage.getItem("userId");
  }

  const isProduction = process.env.NODE_ENV === "production";
  const baseUrl = process.env.REACT_APP_BACKEND_URL.replace(/\/+$/, ""); // Remove trailing slashes
  const socketUri = isProduction ? baseUrl.split('/programas/backendjsport')[0] : baseUrl;
  const socketPath = isProduction ? "/programas/backendjsport/socket.io" : "/socket.io";
  console.log("socketUri", socketUri);
  console.log("socketPath", socketPath);

  const socket = openSocket(socketUri, {
    transports: ["websocket", "polling"],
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

  socket.on("connect", () => {
    console.log("Socket.IO connected:", {
      id: socket.id,
      namespace: socket.nsp,
      path: socket.io.opts.path,
      query: socket.io.opts.query,
    });
  });

  socket.on("connect_error", (error) => {
    console.error("Socket.IO connection error:", {
      message: error.message,
      description: error.description,
      context: error.context,
      namespace: socket.nsp,
      path: socket.io.opts.path,
      query: socket.io.opts.query,
    });
  });

  socket.on("disconnect", (reason) => {
    console.log("Socket.IO disconnected:", {
      reason,
      namespace: socket.nsp,
      path: socket.io.opts.path,
    });
  });

  socket.on("reconnect", (attempt) => {
    console.log("Socket.IO reconnected after attempt:", {
      attempt,
      namespace: socket.nsp,
      path: socket.io.opts.path,
    });
  });

  socket.on("error", (error) => {
    console.error("Socket.IO error:", {
      message: error.message || error,
      namespace: socket.nsp,
      path: socket.io.opts.path,
    });
  });

  socket.onAny((event, ...args) => {
    console.log(`Socket.IO received event: ${event}`, {
      args,
      namespace: socket.nsp,
      path: socket.io.opts.path,
    });
    if (event === "whatsappSession" || event === "company-1-whatsappSession") {
      window.location.reload(false);
    }
  });

  return socket;
}