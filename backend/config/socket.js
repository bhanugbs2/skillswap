const socketIO = require('socket.io');

const userSocketMap = new Map(); // userId -> socketId

const socketConfig = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Register user
    socket.on('register', (userId) => {
      if (userId) {
        userSocketMap.set(userId.toString(), socket.id);
        socket.userId = userId.toString();
        console.log(`User ${userId} registered with socket ${socket.id}`);
        // Broadcast user online status
        io.emit('user_status', { userId: userId.toString(), status: 'online' });
      }
    });

    // Handle typing status
    socket.on('typing', (data) => {
      const { senderId, receiverId, isTyping } = data;
      const receiverSocketId = userSocketMap.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing_status', { senderId, isTyping });
      }
    });

    // Handle message seen
    socket.on('message_seen', (data) => {
      const { chatWith, seenBy } = data; // chatWith is the sender of messages, seenBy is the current reader
      const senderSocketId = userSocketMap.get(chatWith);
      if (senderSocketId) {
        io.to(senderSocketId).emit('messages_marked_seen', { seenBy });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      if (socket.userId) {
        userSocketMap.delete(socket.userId);
        io.emit('user_status', { userId: socket.userId, status: 'offline' });
      }
    });
  });

  global.io = io;
  global.userSocketMap = userSocketMap;

  return io;
};

// Helper function to send real-time events
const sendRealTimeEvent = (userId, eventName, data) => {
  if (global.io && userId) {
    const socketId = global.userSocketMap.get(userId.toString());
    if (socketId) {
      global.io.to(socketId).emit(eventName, data);
    }
  }
};

module.exports = {
  socketConfig,
  sendRealTimeEvent,
  userSocketMap
};
