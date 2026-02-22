import { User, Message, Call } from '../models/index.js';

// Store for random chat matching
const randomChatQueue = [];
const activeRandomChats = new Map();

// Store for WebRTC calls
const activeCalls = new Map();

export const handleSocketConnection = (io, socket) => {
  console.log(`User connected: ${socket.userId}`);

  // Update user's online status
  User.findByIdAndUpdate(socket.userId, {
    isOnline: true,
    socketId: socket.id,
    lastSeen: new Date()
  }).exec();

  // Join personal room
  socket.join(`user:${socket.userId}`);

  // Notify contacts that user is online
  socket.broadcast.emit('user:online', { userId: socket.userId });

  // ==================== MESSAGING ====================

  // Join chat room
  socket.on('chat:join', ({ userId }) => {
    const roomId = [socket.userId, userId].sort().join('-');
    socket.join(`chat:${roomId}`);
    console.log(`User ${socket.userId} joined chat room: ${roomId}`);
  });

  // Leave chat room
  socket.on('chat:leave', ({ userId }) => {
    const roomId = [socket.userId, userId].sort().join('-');
    socket.leave(`chat:${roomId}`);
  });

  // Send message
  socket.on('message:send', async (data, callback) => {
    try {
      const { recipient, content, messageType, fileUrl, replyTo } = data;

      // Create message in database
      const message = await Message.create({
        sender: socket.userId,
        recipient,
        content,
        messageType: messageType || 'text',
        fileUrl,
        replyTo
      });

      await message.populate('sender', 'name avatar');
      if (replyTo) {
        await message.populate({
          path: 'replyTo',
          populate: { path: 'sender', select: 'name avatar' }
        });
      }

      // Send to recipient
      const roomId = [socket.userId, recipient].sort().join('-');
      io.to(`chat:${roomId}`).emit('message:receive', { message });

      // Send notification to recipient if not in chat
      const recipientUser = await User.findById(recipient);
      if (recipientUser?.socketId) {
        io.to(recipientUser.socketId).emit('notification:message', {
          message,
          sender: message.sender
        });
      }

      callback?.({ success: true, message });
    } catch (error) {
      console.error('Message send error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Typing indicator
  socket.on('typing:start', ({ recipient }) => {
    const roomId = [socket.userId, recipient].sort().join('-');
    socket.to(`chat:${roomId}`).emit('typing:start', { userId: socket.userId });
  });

  socket.on('typing:stop', ({ recipient }) => {
    const roomId = [socket.userId, recipient].sort().join('-');
    socket.to(`chat:${roomId}`).emit('typing:stop', { userId: socket.userId });
  });

  // Message read
  socket.on('message:read', async ({ messageId }) => {
    try {
      await Message.findByIdAndUpdate(messageId, {
        $push: {
          readBy: {
            user: socket.userId,
            readAt: new Date()
          }
        }
      });

      // Notify sender
      const message = await Message.findById(messageId);
      if (message) {
        io.to(`user:${message.sender}`).emit('message:read', {
          messageId,
          readBy: socket.userId
        });
      }
    } catch (error) {
      console.error('Message read error:', error);
    }
  });

  // Edit message
  socket.on('message:edit', async ({ messageId, content }, callback) => {
    try {
      const message = await Message.findOneAndUpdate(
        { _id: messageId, sender: socket.userId },
        { content, isEdited: true, editedAt: new Date() },
        { new: true }
      ).populate('sender', 'name avatar');

      if (message) {
        const roomId = message.recipient 
          ? [socket.userId, message.recipient].sort().join('-')
          : `group:${message.group}`;
        io.to(`chat:${roomId}`).emit('message:edited', { message });
      }

      callback?.({ success: true, message });
    } catch (error) {
      console.error('Message edit error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Delete message
  socket.on('message:delete', async ({ messageId }, callback) => {
    try {
      const message = await Message.findOneAndUpdate(
        { _id: messageId, sender: socket.userId },
        { isDeleted: true, deletedAt: new Date(), content: 'This message has been deleted' },
        { new: true }
      );

      if (message) {
        const roomId = message.recipient 
          ? [socket.userId, message.recipient].sort().join('-')
          : `group:${message.group}`;
        io.to(`chat:${roomId}`).emit('message:deleted', { messageId });
      }

      callback?.({ success: true });
    } catch (error) {
      console.error('Message delete error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Add reaction
  socket.on('message:reaction', async ({ messageId, emoji }, callback) => {
    try {
      const message = await Message.findById(messageId);
      
      if (message) {
        const existingReaction = message.reactions.find(
          r => r.user.toString() === socket.userId
        );

        if (existingReaction) {
          existingReaction.emoji = emoji;
        } else {
          message.reactions.push({ user: socket.userId, emoji });
        }

        await message.save();
        await message.populate('reactions.user', 'name avatar');

        const roomId = message.recipient 
          ? [message.sender.toString(), message.recipient.toString()].sort().join('-')
          : `group:${message.group}`;
        
        io.to(`chat:${roomId}`).emit('message:reaction', {
          messageId,
          reactions: message.reactions
        });
      }

      callback?.({ success: true });
    } catch (error) {
      console.error('Reaction error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // ==================== GROUP CHAT ====================

  // Join group room
  socket.on('group:join', ({ groupId }) => {
    socket.join(`group:${groupId}`);
    console.log(`User ${socket.userId} joined group: ${groupId}`);
  });

  // Leave group room
  socket.on('group:leave', ({ groupId }) => {
    socket.leave(`group:${groupId}`);
  });

  // Send group message
  socket.on('group:message', async (data, callback) => {
    try {
      const { groupId, content, messageType, fileUrl, replyTo, mentions } = data;

      const message = await Message.create({
        sender: socket.userId,
        group: groupId,
        content,
        messageType: messageType || 'text',
        fileUrl,
        replyTo,
        mentions
      });

      await message.populate('sender', 'name avatar');
      if (replyTo) {
        await message.populate({
          path: 'replyTo',
          populate: { path: 'sender', select: 'name avatar' }
        });
      }

      io.to(`group:${groupId}`).emit('group:message', { message });

      // Notify mentioned users
      if (mentions?.length > 0) {
        mentions.forEach(userId => {
          io.to(`user:${userId}`).emit('notification:mention', {
            message,
            groupId
          });
        });
      }

      callback?.({ success: true, message });
    } catch (error) {
      console.error('Group message error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Group typing
  socket.on('group:typing', ({ groupId, isTyping }) => {
    socket.to(`group:${groupId}`).emit('group:typing', {
      userId: socket.userId,
      isTyping
    });
  });

  // ==================== WEBRTC CALLS ====================

  // Initiate call
  socket.on('call:initiate', async (data, callback) => {
    try {
      const { recipient, callType, isGroupCall, groupId } = data;

      // Create call record
      const call = await Call.create({
        caller: socket.userId,
        recipient,
        callType,
        isGroupCall,
        group: groupId
      });

      await call.populate('caller', 'name avatar');

      // Store active call
      const callRoom = `call:${call._id}`;
      activeCalls.set(call._id.toString(), {
        callId: call._id,
        caller: socket.userId,
        recipient,
        callType,
        room: callRoom
      });

      socket.join(callRoom);

      // Notify recipient
      const recipientUser = await User.findById(recipient);
      if (recipientUser?.socketId) {
        io.to(recipientUser.socketId).emit('call:incoming', {
          call: {
            _id: call._id,
            caller: call.caller,
            callType,
            isGroupCall
          }
        });
      }

      callback?.({ success: true, call });
    } catch (error) {
      console.error('Call initiate error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Accept call
  socket.on('call:accept', async ({ callId }, callback) => {
    try {
      const call = await Call.findById(callId);
      
      if (call) {
        const callRoom = `call:${callId}`;
        socket.join(callRoom);

        // Notify caller
        io.to(`user:${call.caller}`).emit('call:accepted', { callId });

        callback?.({ success: true });
      }
    } catch (error) {
      console.error('Call accept error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Reject call
  socket.on('call:reject', async ({ callId, reason }, callback) => {
    try {
      const call = await Call.findByIdAndUpdate(callId, {
        status: reason === 'busy' ? 'busy' : 'rejected',
        endedAt: new Date()
      });

      if (call) {
        io.to(`user:${call.caller}`).emit('call:rejected', { callId, reason });
        activeCalls.delete(callId);
      }

      callback?.({ success: true });
    } catch (error) {
      console.error('Call reject error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // End call
  socket.on('call:end', async ({ callId, duration }, callback) => {
    try {
      const call = await Call.findByIdAndUpdate(callId, {
        status: 'completed',
        endedAt: new Date(),
        duration
      });

      if (call) {
        const callRoom = `call:${callId}`;
        io.to(callRoom).emit('call:ended', { callId, duration });
        
        // Leave call room
        io.socketsLeave(callRoom);
        activeCalls.delete(callId);
      }

      callback?.({ success: true });
    } catch (error) {
      console.error('Call end error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // WebRTC signaling
  socket.on('call:offer', ({ callId, offer, to }) => {
    io.to(`user:${to}`).emit('call:offer', { callId, offer, from: socket.userId });
  });

  socket.on('call:answer', ({ callId, answer, to }) => {
    io.to(`user:${to}`).emit('call:answer', { callId, answer, from: socket.userId });
  });

  socket.on('call:ice-candidate', ({ callId, candidate, to }) => {
    io.to(`user:${to}`).emit('call:ice-candidate', { callId, candidate, from: socket.userId });
  });

  // ==================== RANDOM CHAT ====================

  // Join random chat queue
  socket.on('random:join', (data, callback) => {
    try {
      // Remove from queue if already in
      const existingIndex = randomChatQueue.findIndex(
        item => item.userId === socket.userId
      );
      if (existingIndex !== -1) {
        randomChatQueue.splice(existingIndex, 1);
      }

      // Check if there's someone waiting
      if (randomChatQueue.length > 0) {
        const partner = randomChatQueue.shift();
        const roomId = `random:${socket.userId}:${partner.userId}`;

        // Store active chat
        activeRandomChats.set(socket.userId, {
          partnerId: partner.userId,
          roomId
        });
        activeRandomChats.set(partner.userId, {
          partnerId: socket.userId,
          roomId
        });

        // Join both users to room
        socket.join(roomId);
        io.to(partner.socketId).socketsJoin(roomId);

        // Notify both users
        io.to(roomId).emit('random:matched', { roomId });
      } else {
        // Add to queue
        randomChatQueue.push({
          userId: socket.userId,
          socketId: socket.id,
          preferences: data.preferences || {}
        });

        socket.emit('random:waiting');
      }

      callback?.({ success: true });
    } catch (error) {
      console.error('Random chat join error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Send random chat message
  socket.on('random:message', ({ roomId, content }, callback) => {
    try {
      socket.to(roomId).emit('random:message', {
        content,
        from: socket.userId
      });
      callback?.({ success: true });
    } catch (error) {
      callback?.({ success: false, error: error.message });
    }
  });

  // Skip current partner
  socket.on('random:skip', (callback) => {
    try {
      const chat = activeRandomChats.get(socket.userId);
      
      if (chat) {
        const { partnerId, roomId } = chat;
        
        // Notify partner
        io.to(`user:${partnerId}`).emit('random:skipped');
        
        // Leave room
        socket.leave(roomId);
        
        // Clean up
        activeRandomChats.delete(socket.userId);
        activeRandomChats.delete(partnerId);
      }

      // Rejoin queue
      socket.emit('random:join');
      callback?.({ success: true });
    } catch (error) {
      console.error('Random skip error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // Leave random chat
  socket.on('random:leave', (callback) => {
    try {
      const chat = activeRandomChats.get(socket.userId);
      
      if (chat) {
        const { partnerId, roomId } = chat;
        
        io.to(`user:${partnerId}`).emit('random:left');
        socket.leave(roomId);
        
        activeRandomChats.delete(socket.userId);
        activeRandomChats.delete(partnerId);
      }

      // Remove from queue if in queue
      const queueIndex = randomChatQueue.findIndex(
        item => item.userId === socket.userId
      );
      if (queueIndex !== -1) {
        randomChatQueue.splice(queueIndex, 1);
      }

      callback?.({ success: true });
    } catch (error) {
      console.error('Random leave error:', error);
      callback?.({ success: false, error: error.message });
    }
  });

  // ==================== PRIVATE ROOMS ====================

  // Join private room
  socket.on('room:join', ({ roomId }) => {
    socket.join(`room:${roomId}`);
    socket.to(`room:${roomId}`).emit('room:user-joined', { userId: socket.userId });
  });

  // Leave private room
  socket.on('room:leave', ({ roomId }) => {
    socket.leave(`room:${roomId}`);
    socket.to(`room:${roomId}`).emit('room:user-left', { userId: socket.userId });
  });

  // Room signaling (for video/audio)
  socket.on('room:offer', ({ roomId, offer, to }) => {
    io.to(`user:${to}`).emit('room:offer', { roomId, offer, from: socket.userId });
  });

  socket.on('room:answer', ({ roomId, answer, to }) => {
    io.to(`user:${to}`).emit('room:answer', { roomId, answer, from: socket.userId });
  });

  socket.on('room:ice-candidate', ({ roomId, candidate, to }) => {
    io.to(`user:${to}`).emit('room:ice-candidate', { roomId, candidate, from: socket.userId });
  });

  // Room chat
  socket.on('room:message', ({ roomId, content }) => {
    socket.to(`room:${roomId}`).emit('room:message', {
      content,
      from: socket.userId,
      timestamp: new Date()
    });
  });

  // ==================== DISCONNECT ====================

  socket.on('disconnect', async () => {
    console.log(`User disconnected: ${socket.userId}`);

    // Update user's offline status
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: false,
      socketId: null,
      lastSeen: new Date()
    });

    // Notify contacts
    socket.broadcast.emit('user:offline', { userId: socket.userId });

    // Clean up random chat
    const chat = activeRandomChats.get(socket.userId);
    if (chat) {
      const { partnerId, roomId } = chat;
      io.to(`user:${partnerId}`).emit('random:left');
      activeRandomChats.delete(socket.userId);
      activeRandomChats.delete(partnerId);
    }

    // Remove from random queue
    const queueIndex = randomChatQueue.findIndex(
      item => item.userId === socket.userId
    );
    if (queueIndex !== -1) {
      randomChatQueue.splice(queueIndex, 1);
    }

    // Handle ongoing calls
    for (const [callId, callData] of activeCalls.entries()) {
      if (callData.caller === socket.userId || callData.recipient === socket.userId) {
        io.to(callData.room).emit('call:ended', { callId, reason: 'disconnected' });
        activeCalls.delete(callId);
        
        // Update call status
        await Call.findByIdAndUpdate(callId, {
          status: 'missed',
          endedAt: new Date()
        });
      }
    }
  });
};
