import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunks
export const fetchCallHistory = createAsyncThunk(
  'call/fetchCallHistory',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/calls');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch call history');
    }
  }
);

export const fetchMissedCalls = createAsyncThunk(
  'call/fetchMissedCalls',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/calls/missed');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch missed calls');
    }
  }
);

const callSlice = createSlice({
  name: 'call',
  initialState: {
    isInCall: false,
    incomingCall: null,
    outgoingCall: null,
    callType: null, // 'video' | 'audio'
    isGroupCall: false,
    callHistory: [],
    missedCalls: [],
    localStream: null,
    remoteStream: null,
    screenStream: null,
    isMuted: false,
    isVideoOff: false,
    isScreenSharing: false,
    callDuration: 0,
    callTimer: null,
    peerConnection: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    setIncomingCall: (state, action) => {
      state.incomingCall = action.payload;
    },
    clearIncomingCall: (state) => {
      state.incomingCall = null;
    },
    setOutgoingCall: (state, action) => {
      state.outgoingCall = action.payload;
    },
    clearOutgoingCall: (state) => {
      state.outgoingCall = null;
    },
    setCallStarted: (state, action) => {
      state.isInCall = true;
      state.callType = action.payload.callType;
      state.isGroupCall = action.payload.isGroupCall || false;
      state.incomingCall = null;
      state.outgoingCall = null;
    },
    setCallEnded: (state) => {
      state.isInCall = false;
      state.incomingCall = null;
      state.outgoingCall = null;
      state.callType = null;
      state.isGroupCall = false;
      state.localStream = null;
      state.remoteStream = null;
      state.screenStream = null;
      state.isMuted = false;
      state.isVideoOff = false;
      state.isScreenSharing = false;
      state.callDuration = 0;
      if (state.callTimer) {
        clearInterval(state.callTimer);
        state.callTimer = null;
      }
    },
    setLocalStream: (state, action) => {
      state.localStream = action.payload;
    },
    setRemoteStream: (state, action) => {
      state.remoteStream = action.payload;
    },
    setScreenStream: (state, action) => {
      state.screenStream = action.payload;
    },
    toggleMute: (state) => {
      state.isMuted = !state.isMuted;
      if (state.localStream) {
        state.localStream.getAudioTracks().forEach(track => {
          track.enabled = !state.isMuted;
        });
      }
    },
    toggleVideo: (state) => {
      state.isVideoOff = !state.isVideoOff;
      if (state.localStream) {
        state.localStream.getVideoTracks().forEach(track => {
          track.enabled = !state.isVideoOff;
        });
      }
    },
    setScreenSharing: (state, action) => {
      state.isScreenSharing = action.payload;
    },
    incrementCallDuration: (state) => {
      state.callDuration += 1;
    },
    setCallTimer: (state, action) => {
      state.callTimer = action.payload;
    },
    setPeerConnection: (state, action) => {
      state.peerConnection = action.payload;
    },
    clearCallState: (state) => {
      state.isInCall = false;
      state.incomingCall = null;
      state.outgoingCall = null;
      state.callType = null;
      state.isGroupCall = false;
      state.localStream = null;
      state.remoteStream = null;
      state.screenStream = null;
      state.isMuted = false;
      state.isVideoOff = false;
      state.isScreenSharing = false;
      state.callDuration = 0;
      if (state.callTimer) {
        clearInterval(state.callTimer);
      }
      state.callTimer = null;
      state.peerConnection = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Call History
      .addCase(fetchCallHistory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCallHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.callHistory = action.payload.data.calls;
      })
      .addCase(fetchCallHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Missed Calls
      .addCase(fetchMissedCalls.fulfilled, (state, action) => {
        state.missedCalls = action.payload.data.calls;
      });
  },
});

export const {
  setIncomingCall,
  clearIncomingCall,
  setOutgoingCall,
  clearOutgoingCall,
  setCallStarted,
  setCallEnded,
  setLocalStream,
  setRemoteStream,
  setScreenStream,
  toggleMute,
  toggleVideo,
  setScreenSharing,
  incrementCallDuration,
  setCallTimer,
  setPeerConnection,
  clearCallState,
} = callSlice.actions;

export default callSlice.reducer;
