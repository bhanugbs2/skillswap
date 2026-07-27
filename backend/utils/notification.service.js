const Notification = require('../models/Notification');
const { sendRealTimeEvent } = require('../config/socket');

/**
 * Creates a notification in the database and sends it via Socket.io to the user if they are online.
 * @param {string} userId - ID of the target user.
 * @param {string} title - Title of the notification.
 * @param {string} message - Notification text.
 * @param {string} type - Notification type ('booking', 'message', 'review', 'system').
 * @param {string} link - Navigation path (e.g. '/bookings', '/messages').
 */
const createNotification = async (userId, title, message, type, link = '') => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      link,
    });

    // Send real-time socket event
    sendRealTimeEvent(userId.toString(), 'notification', notification);

    return notification;
  } catch (err) {
    console.error('Error creating database/socket notification:', err);
  }
};

module.exports = { createNotification };
