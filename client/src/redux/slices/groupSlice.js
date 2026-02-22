import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunks
export const fetchGroups = createAsyncThunk(
  'group/fetchGroups',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/groups');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch groups');
    }
  }
);

export const createGroup = createAsyncThunk(
  'group/createGroup',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axios.post('/groups', data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create group');
    }
  }
);

export const getGroupById = createAsyncThunk(
  'group/getGroupById',
  async (groupId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/groups/${groupId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get group');
    }
  }
);

export const updateGroup = createAsyncThunk(
  'group/updateGroup',
  async ({ groupId, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/groups/${groupId}`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update group');
    }
  }
);

export const deleteGroup = createAsyncThunk(
  'group/deleteGroup',
  async (groupId, { rejectWithValue }) => {
    try {
      await axios.delete(`/groups/${groupId}`);
      return { groupId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete group');
    }
  }
);

export const addGroupMember = createAsyncThunk(
  'group/addGroupMember',
  async ({ groupId, userId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/groups/${groupId}/members`, { userId });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add member');
    }
  }
);

export const removeGroupMember = createAsyncThunk(
  'group/removeGroupMember',
  async ({ groupId, userId }, { rejectWithValue }) => {
    try {
      await axios.delete(`/groups/${groupId}/members/${userId}`);
      return { groupId, userId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove member');
    }
  }
);

export const joinGroup = createAsyncThunk(
  'group/joinGroup',
  async (inviteLink, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/groups/join/${inviteLink}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to join group');
    }
  }
);

export const fetchGroupMessages = createAsyncThunk(
  'group/fetchGroupMessages',
  async ({ groupId, page = 1 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/groups/${groupId}/messages?page=${page}`);
      return { ...response.data, groupId, page };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

export const searchGroups = createAsyncThunk(
  'group/searchGroups',
  async (query, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/groups/search?query=${query}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed');
    }
  }
);

const groupSlice = createSlice({
  name: 'group',
  initialState: {
    groups: [],
    activeGroup: null,
    groupMessages: {},
    searchResults: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    setActiveGroup: (state, action) => {
      state.activeGroup = action.payload;
    },
    clearActiveGroup: (state) => {
      state.activeGroup = null;
    },
    receiveGroupMessage: (state, action) => {
      const { message } = action.payload;
      const groupId = message.group;
      
      if (!state.groupMessages[groupId]) {
        state.groupMessages[groupId] = [];
      }
      
      // Check if message already exists
      const exists = state.groupMessages[groupId].find(m => m._id === message._id);
      if (!exists) {
        state.groupMessages[groupId].push(message);
      }
      
      // Update last message in groups list
      const groupIndex = state.groups.findIndex(g => g._id === groupId);
      if (groupIndex !== -1) {
        state.groups[groupIndex].lastMessage = message;
        state.groups[groupIndex].lastMessageAt = message.createdAt;
      }
    },
    updateGroupMessage: (state, action) => {
      const { message } = action.payload;
      const groupId = message.group;
      
      if (state.groupMessages[groupId]) {
        const index = state.groupMessages[groupId].findIndex(m => m._id === message._id);
        if (index !== -1) {
          state.groupMessages[groupId][index] = message;
        }
      }
    },
    deleteGroupMessage: (state, action) => {
      const { messageId, groupId } = action.payload;
      
      if (state.groupMessages[groupId]) {
        const index = state.groupMessages[groupId].findIndex(m => m._id === messageId);
        if (index !== -1) {
          state.groupMessages[groupId][index].isDeleted = true;
          state.groupMessages[groupId][index].content = 'This message has been deleted';
        }
      }
    },
    updateGroupReactions: (state, action) => {
      const { messageId, reactions, groupId } = action.payload;
      
      if (state.groupMessages[groupId]) {
        const message = state.groupMessages[groupId].find(m => m._id === messageId);
        if (message) {
          message.reactions = reactions;
        }
      }
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Groups
      .addCase(fetchGroups.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.isLoading = false;
        state.groups = action.payload.data.groups;
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Group
      .addCase(createGroup.fulfilled, (state, action) => {
        state.groups.unshift(action.payload.data.group);
      })
      // Get Group By Id
      .addCase(getGroupById.fulfilled, (state, action) => {
        state.activeGroup = action.payload.data.group;
      })
      // Update Group
      .addCase(updateGroup.fulfilled, (state, action) => {
        const updatedGroup = action.payload.data.group;
        const index = state.groups.findIndex(g => g._id === updatedGroup._id);
        if (index !== -1) {
          state.groups[index] = updatedGroup;
        }
        if (state.activeGroup?._id === updatedGroup._id) {
          state.activeGroup = updatedGroup;
        }
      })
      // Delete Group
      .addCase(deleteGroup.fulfilled, (state, action) => {
        const { groupId } = action.payload;
        state.groups = state.groups.filter(g => g._id !== groupId);
        if (state.activeGroup?._id === groupId) {
          state.activeGroup = null;
        }
      })
      // Add Group Member
      .addCase(addGroupMember.fulfilled, (state, action) => {
        const updatedGroup = action.payload.data.group;
        const index = state.groups.findIndex(g => g._id === updatedGroup._id);
        if (index !== -1) {
          state.groups[index] = updatedGroup;
        }
        if (state.activeGroup?._id === updatedGroup._id) {
          state.activeGroup = updatedGroup;
        }
      })
      // Remove Group Member
      .addCase(removeGroupMember.fulfilled, (state, action) => {
        const { groupId, userId } = action.payload;
        if (state.activeGroup?._id === groupId) {
          state.activeGroup.members = state.activeGroup.members.filter(
            m => m.user._id !== userId
          );
        }
      })
      // Join Group
      .addCase(joinGroup.fulfilled, (state, action) => {
        state.groups.unshift(action.payload.data.group);
      })
      // Fetch Group Messages
      .addCase(fetchGroupMessages.fulfilled, (state, action) => {
        const { messages, groupId, page } = action.payload.data;
        
        if (page === 1) {
          state.groupMessages[groupId] = messages;
        } else {
          state.groupMessages[groupId] = [...messages, ...(state.groupMessages[groupId] || [])];
        }
      })
      // Search Groups
      .addCase(searchGroups.fulfilled, (state, action) => {
        state.searchResults = action.payload.data.groups;
      });
  },
});

export const {
  setActiveGroup,
  clearActiveGroup,
  receiveGroupMessage,
  updateGroupMessage,
  deleteGroupMessage,
  updateGroupReactions,
  clearSearchResults,
  clearError,
} = groupSlice.actions;

export default groupSlice.reducer;
