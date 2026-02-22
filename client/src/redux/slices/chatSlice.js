import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunks
export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ userId, page = 1 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/messages/${userId}?page=${page}`);
      return { ...response.data, userId, page };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ recipient, content, file, replyTo }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      if (content) formData.append('content', content);
      if (recipient) formData.append('recipient', recipient);
      if (file) formData.append('file', file);
      if (replyTo) formData.append('replyTo', replyTo);

      const response = await axios.post('/messages', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send message');
    }
  }
);

export const editMessage = createAsyncThunk(
  'chat/editMessage',
  async ({ messageId, content }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/messages/${messageId}`, { content });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to edit message');
    }
  }
);

export const deleteMessage = createAsyncThunk(
  'chat/deleteMessage',
  async (messageId, { rejectWithValue }) => {
    try {
      await axios.delete(`/messages/${messageId}`);
      return { messageId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete message');
    }
  }
);

export const searchMessages = createAsyncThunk(
  'chat/searchMessages',
  async (query, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/messages/search?query=${query}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed');
    }
  }
);

export const markMessagesAsRead = createAsyncThunk(
  'chat/markMessagesAsRead',
  async (userId, { rejectWithValue }) => {
    try {
      await axios.post(`/messages/read/${userId}`);
      return { userId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark as read');
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  'chat/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/messages/unread/count');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch unread count');
    }
  }
);

export const addReaction = createAsyncThunk(
  'chat/addReaction',
  async ({ messageId, emoji }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/messages/${messageId}/reactions`, { emoji });
      return { messageId, reactions: response.data.data.reactions };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add reaction');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: {},
    activeChat: null,
    typingUsers: {},
    onlineUsers: [],
    unreadCount: {},
    totalUnread: 0,
    isLoading: false,
    error: null,
    searchResults: [],
    socket: null,
    replyTo: null,
  },
  reducers: {
    setActiveChat: (state, action) => {
      state.activeChat = action.payload;
      state.replyTo = null;
    },
    clearActiveChat: (state) => {
      state.activeChat = null;
      state.replyTo = null;
    },
    setSocket: (state, action) => {
      state.socket = action.payload;
    },
    receiveMessage: (state, action) => {
      const { message } = action.payload;
      const chatId = message.recipient || message.group;
      
      if (!state.messages[chatId]) {
        state.messages[chatId] = [];
      }
      
      // Check if message already exists
      const exists = state.messages[chatId].find(m => m._id === message._id);
      if (!exists) {
        state.messages[chatId].push(message);
      }
      
      // Update unread count if not active chat
      if (state.activeChat !== chatId) {
        state.unreadCount[chatId] = (state.unreadCount[chatId] || 0) + 1;
        state.totalUnread += 1;
      }
    },
    updateMessage: (state, action) => {
      const { message } = action.payload;
      const chatId = message.recipient || message.group;
      
      if (state.messages[chatId]) {
        const index = state.messages[chatId].findIndex(m => m._id === message._id);
        if (index !== -1) {
          state.messages[chatId][index] = message;
        }
      }
    },
    deleteMessageLocal: (state, action) => {
      const { messageId } = action.payload;
      
      Object.keys(state.messages).forEach(chatId => {
        const index = state.messages[chatId].findIndex(m => m._id === messageId);
        if (index !== -1) {
          state.messages[chatId][index].isDeleted = true;
          state.messages[chatId][index].content = 'This message has been deleted';
        }
      });
    },
    setTyping: (state, action) => {
      const { userId, isTyping } = action.payload;
      if (isTyping) {
        state.typingUsers[userId] = true;
      } else {
        delete state.typingUsers[userId];
      }
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    addOnlineUser: (state, action) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload);
      }
    },
    removeOnlineUser: (state, action) => {
      state.onlineUsers = state.onlineUsers.filter(id => id !== action.payload);
    },
    clearMessages: (state, action) => {
      const chatId = action.payload;
      delete state.messages[chatId];
    },
    setReplyTo: (state, action) => {
      state.replyTo = action.payload;
    },
    clearReplyTo: (state) => {
      state.replyTo = null;
    },
    updateReactions: (state, action) => {
      const { messageId, reactions } = action.payload;
      
      Object.keys(state.messages).forEach(chatId => {
        const message = state.messages[chatId].find(m => m._id === messageId);
        if (message) {
          message.reactions = reactions;
        }
      });
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Messages
      .addCase(fetchMessages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        const { messages, userId, page } = action.payload.data;
        
        if (page === 1) {
          state.messages[userId] = messages;
        } else {
          state.messages[userId] = [...messages, ...(state.messages[userId] || [])];
        }
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Send Message
      .addCase(sendMessage.fulfilled, (state, action) => {
        const { message } = action.payload.data;
        const chatId = message.recipient;
        
        if (!state.messages[chatId]) {
          state.messages[chatId] = [];
        }
        state.messages[chatId].push(message);
        state.replyTo = null;
      })
      // Edit Message
      .addCase(editMessage.fulfilled, (state, action) => {
        const { message } = action.payload.data;
        const chatId = message.recipient || message.group;
        
        if (state.messages[chatId]) {
          const index = state.messages[chatId].findIndex(m => m._id === message._id);
          if (index !== -1) {
            state.messages[chatId][index] = message;
          }
        }
      })
      // Delete Message
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const { messageId } = action.payload;
        
        Object.keys(state.messages).forEach(chatId => {
          const index = state.messages[chatId].findIndex(m => m._id === messageId);
          if (index !== -1) {
            state.messages[chatId][index].isDeleted = true;
            state.messages[chatId][index].content = 'This message has been deleted';
          }
        });
      })
      // Search Messages
      .addCase(searchMessages.fulfilled, (state, action) => {
        state.searchResults = action.payload.data.messages;
      })
      // Fetch Unread Count
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        const { total, byUser } = action.payload.data;
        state.totalUnread = total;
        state.unreadCount = byUser.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {});
      })
      // Add Reaction
      .addCase(addReaction.fulfilled, (state, action) => {
        const { messageId, reactions } = action.payload;
        
        Object.keys(state.messages).forEach(chatId => {
          const message = state.messages[chatId].find(m => m._id === messageId);
          if (message) {
            message.reactions = reactions;
          }
        });
      });
  },
});

export const {
  setActiveChat,
  clearActiveChat,
  setSocket,
  receiveMessage,
  updateMessage,
  deleteMessageLocal,
  setTyping,
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
  clearMessages,
  setReplyTo,
  clearReplyTo,
  updateReactions,
  clearSearchResults,
} = chatSlice.actions;

export default chatSlice.reducer;
