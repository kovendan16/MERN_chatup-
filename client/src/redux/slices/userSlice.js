import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunks
export const searchUsers = createAsyncThunk(
  'user/searchUsers',
  async (query, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/users/search?query=${query}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed');
    }
  }
);

export const getUserById = createAsyncThunk(
  'user/getUserById',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get user');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'user/updateProfile',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axios.put('/users/profile', data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

export const uploadAvatar = createAsyncThunk(
  'user/uploadAvatar',
  async (file, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await axios.put('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload avatar');
    }
  }
);

export const deleteAvatar = createAsyncThunk(
  'user/deleteAvatar',
  async (_, { rejectWithValue }) => {
    try {
      await axios.delete('/users/avatar');
      return {};
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete avatar');
    }
  }
);

export const blockUser = createAsyncThunk(
  'user/blockUser',
  async (userId, { rejectWithValue }) => {
    try {
      await axios.post(`/users/block/${userId}`);
      return { userId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to block user');
    }
  }
);

export const unblockUser = createAsyncThunk(
  'user/unblockUser',
  async (userId, { rejectWithValue }) => {
    try {
      await axios.post(`/users/unblock/${userId}`);
      return { userId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to unblock user');
    }
  }
);

export const getBlockedUsers = createAsyncThunk(
  'user/getBlockedUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/users/blocked');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get blocked users');
    }
  }
);

export const addContact = createAsyncThunk(
  'user/addContact',
  async (userId, { rejectWithValue }) => {
    try {
      await axios.post(`/users/contacts/${userId}`);
      return { userId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add contact');
    }
  }
);

export const removeContact = createAsyncThunk(
  'user/removeContact',
  async (userId, { rejectWithValue }) => {
    try {
      await axios.delete(`/users/contacts/${userId}`);
      return { userId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove contact');
    }
  }
);

export const deleteAccount = createAsyncThunk(
  'user/deleteAccount',
  async (password, { rejectWithValue }) => {
    try {
      await axios.delete('/users/account', { data: { password } });
      return {};
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete account');
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: {
    users: [],
    selectedUser: null,
    blockedUsers: [],
    contacts: [],
    searchResults: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUserStatus: (state, action) => {
      const { userId, isOnline, lastSeen } = action.payload;
      
      // Update in users list
      const userIndex = state.users.findIndex(u => u._id === userId);
      if (userIndex !== -1) {
        state.users[userIndex].isOnline = isOnline;
        state.users[userIndex].lastSeen = lastSeen;
      }
      
      // Update in selected user
      if (state.selectedUser?._id === userId) {
        state.selectedUser.isOnline = isOnline;
        state.selectedUser.lastSeen = lastSeen;
      }
      
      // Update in search results
      const searchIndex = state.searchResults.findIndex(u => u._id === userId);
      if (searchIndex !== -1) {
        state.searchResults[searchIndex].isOnline = isOnline;
        state.searchResults[searchIndex].lastSeen = lastSeen;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Search Users
      .addCase(searchUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.searchResults = action.payload.data.users;
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get User By Id
      .addCase(getUserById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedUser = action.payload.data.user;
      })
      .addCase(getUserById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Upload Avatar
      .addCase(uploadAvatar.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadAvatar.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(uploadAvatar.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get Blocked Users
      .addCase(getBlockedUsers.fulfilled, (state, action) => {
        state.blockedUsers = action.payload.data.blockedUsers;
      })
      // Block User
      .addCase(blockUser.fulfilled, (state, action) => {
        const { userId } = action.payload;
        if (!state.blockedUsers.find(u => u._id === userId)) {
          state.blockedUsers.push({ _id: userId });
        }
      })
      // Unblock User
      .addCase(unblockUser.fulfilled, (state, action) => {
        const { userId } = action.payload;
        state.blockedUsers = state.blockedUsers.filter(u => u._id !== userId);
      });
  },
});

export const { clearSelectedUser, clearSearchResults, clearError, updateUserStatus } = userSlice.actions;
export default userSlice.reducer;
