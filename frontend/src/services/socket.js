import { io } from 'socket.io-client';
import { store } from '../redux/store';
import { receiveMessage, updateTypingStatus } from '../redux/slices/chatSlice';
import { addNotification } from '../redux/slices/notificationSlice';

let socket = null;

/**
 * Initiates the client socket connection and sets up listeners.
 * @param {string} userId - Current logged in user ID.
 */
export const initiateSocket = (userId) => {
  if (socket) return socket;

  // Use the origin URL (Vite proxy redirects it if necessary, or empty for production domain)
  socket = io(window.location.origin, {
    autoConnect: true,
    withCredentials: true,
  });

  socket.on('connect', () => {
    console.log('Websocket connected to server.');
    socket.emit('register', userId);
  });

  // Receive message
  socket.on('receive_message', (message) => {
    store.dispatch(receiveMessage(message));
  });

  // Typing indicator changes
  socket.on('typing_status', (data) => {
    store.dispatch(updateTypingStatus(data));
  });

  // Real-time notifications
  socket.on('notification', (notification) => {
    store.dispatch(addNotification(notification));
  });

  socket.on('disconnect', () => {
    console.log('Websocket disconnected.');
  });

  return socket;
};

/**
 * Returns the current active socket instance.
 */
export const getSocket = () => socket;

/**
 * Disconnects the socket and resets reference.
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
