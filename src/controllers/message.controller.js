const { Message } = require('../models/Message');
const { Connection } = require('../models/Connection');
const { sendResponse, sendError } = require('../utils/apiResponse');

const sendMessage = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { connectionId, receiverId, message } = req.body;

    // Verify connection exists and is accepted
    const connection = await Connection.findOne({
      _id: connectionId,
      status: 'accepted',
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId },
      ],
    });

    if (!connection) {
      sendError(res, 403, 'You can only message accepted connections');
      return;
    }

    const newMessage = await Message.create({
      sender: senderId,
      receiver: receiverId,
      connectionId,
      message,
    });

    sendResponse({
      res,
      statusCode: 201,
      message: 'Message sent',
      data: { message: newMessage },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to send message');
  }
};

const getMessages = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const userId = req.user._id;
    const { page = 1, limit = 50 } = req.query;

    // Verify user is part of connection
    const connection = await Connection.findOne({
      _id: connectionId,
      $or: [{ sender: userId }, { receiver: userId }],
    });

    if (!connection) {
      sendError(res, 403, 'Access denied');
      return;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Message.countDocuments({ connectionId });
    const messages = await Message.find({ connectionId })
      .populate('sender', 'name profileImage')
      .populate('receiver', 'name profileImage')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Mark messages as read
    await Message.updateMany(
      { connectionId, receiver: userId, isRead: false },
      { isRead: true }
    );

    sendResponse({
      res,
      message: 'Messages retrieved',
      data: { messages },
      meta: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get messages');
  }
};

const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get all accepted connections
    const connections = await Connection.find({
      $or: [{ sender: userId }, { receiver: userId }],
      status: 'accepted',
    })
      .populate('sender', 'name profileImage city')
      .populate('receiver', 'name profileImage city')
      .sort({ updatedAt: -1 });

    // Get last message and unread count for each connection
    const conversations = await Promise.all(
      connections.map(async (conn) => {
        const lastMessage = await Message.findOne({
          connectionId: conn._id,
        })
          .sort({ createdAt: -1 })
          .lean();

        const unreadCount = await Message.countDocuments({
          connectionId: conn._id,
          receiver: userId,
          isRead: false,
        });

        return {
          connection: conn,
          lastMessage,
          unreadCount,
        };
      })
    );

    sendResponse({
      res,
      message: 'Conversations retrieved',
      data: { conversations },
    });
  } catch (error) {
    sendError(res, 500, error.message || 'Failed to get conversations');
  }
};

module.exports = { sendMessage, getMessages, getConversations };
