const Message = require('../models/Message');
const User = require('../models/User');
const { uploadFile } = require('../utils/fileUpload');
const { sendRealTimeEvent } = require('../config/socket');

// @desc    Send a message
// @route   POST /api/chat
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content } = req.body;

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Recipient user not found' });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = await uploadFile(req.file.path);
    }

    const message = await Message.create({
      sender: req.user.id,
      receiver: receiverId,
      content: content || '',
      imageUrl,
    });

    // Populate sender details for immediate frontend consumption
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name username profilePicture')
      .populate('receiver', 'name username profilePicture');

    // Emit real-time message through sockets
    sendRealTimeEvent(receiverId, 'receive_message', populatedMessage);

    res.status(201).json({
      success: true,
      message: populatedMessage,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all chat threads for the inbox list
// @route   GET /api/chat/threads
// @access  Private
exports.getChats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Fetch all messages involving user
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    })
    .populate('sender', 'name username profilePicture')
    .populate('receiver', 'name username profilePicture')
    .sort({ createdAt: -1 });

    const chatMap = new Map();

    messages.forEach((msg) => {
      const otherUser = msg.sender._id.toString() === userId ? msg.receiver : msg.sender;
      const otherUserId = otherUser._id.toString();

      if (!chatMap.has(otherUserId)) {
        chatMap.set(otherUserId, {
          user: otherUser,
          lastMessage: msg,
          unreadCount: (msg.receiver._id.toString() === userId && !msg.isRead) ? 1 : 0
        });
      } else {
        if (msg.receiver._id.toString() === userId && !msg.isRead) {
          chatMap.get(otherUserId).unreadCount += 1;
        }
      }
    });

    const chats = Array.from(chatMap.values());

    res.status(200).json({
      success: true,
      chats,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get chat message logs with a user
// @route   GET /api/chat/messages/:receiverId
// @access  Private
exports.getChatHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const partnerId = req.params.receiverId;

    // Fetch messages exchange
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: partnerId },
        { sender: partnerId, receiver: userId }
      ]
    })
    .populate('sender', 'name username profilePicture')
    .populate('receiver', 'name username profilePicture')
    .sort({ createdAt: 1 }); // Sort chronologically

    // Mark messages sent by the partner as read
    await Message.updateMany(
      { sender: partnerId, receiver: userId, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      messages,
    });
  } catch (err) {
    next(err);
  }
};
