import { createContext, useContext, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import {
  receiveMessage,
  updateMessage,
  deleteMessageLocal,
  setTyping,
  addOnlineUser,
  removeOnlineUser,
  updateReactions,
} from '../redux/slices/chatSlice';
import {
  receiveGroupMessage,
  updateGroupMessage,
  deleteGroupMessage,
  updateGroupReactions,
} from '../redux/slices/groupSlice';
import {
  setIncomingCall,
  setCallStarted,
  setCallEnded,
} from '../redux/slices/callSlice';
import { addNotification } from '../redux/slices/uiSlice';
import { updateUserStatus } from '../redux/slices/userSlice';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const { isAuthenticated, token, user } = useSelector((state) => state.auth);
  const { activeChat } = useSelector((state) => state.chat);
  const { activeGroup } = useSelector((state) => state.group);

  // Initialize socket connection
  useEffect(() => {
    if (isAuthenticated && token) {
      const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      socketRef.current = socket;

      // Connection events
      socket.on('connect', () => {
        console.log('Socket connected');
      });

      socket.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      // Message events
      socket.on('message:receive', ({ message }) => {
        dispatch(receiveMessage({ message }));
        
        // Show notification if not in active chat
        if (activeChat !== message.sender._id) {
          dispatch(addNotification({
            type: 'message',
            title: `New message from ${message.sender.name}`,
            content: message.content,
            sender: message.sender,
          }));
          
          // Play sound if enabled
          const soundEnabled = localStorage.getItem('soundEnabled') !== 'false';
          if (soundEnabled) {
            const audio = new Audio('/notification.mp3');
            audio.play().catch(() => {});
          }
        }
      });

      socket.on('message:edited', ({ message }) => {
        dispatch(updateMessage({ message }));
      });

      socket.on('message:deleted', ({ messageId }) => {
        dispatch(deleteMessageLocal({ messageId }));
      });

      socket.on('message:reaction', ({ messageId, reactions }) => {
        dispatch(updateReactions({ messageId, reactions }));
      });

      // Typing events
      socket.on('typing:start', ({ userId }) => {
        dispatch(setTyping({ userId, isTyping: true }));
      });

      socket.on('typing:stop', ({ userId }) => {
        dispatch(setTyping({ userId, isTyping: false }));
      });

      // Online status events
      socket.on('user:online', ({ userId }) => {
        dispatch(addOnlineUser(userId));
        dispatch(updateUserStatus({ userId, isOnline: true, lastSeen: new Date() }));
      });

      socket.on('user:offline', ({ userId }) => {
        dispatch(removeOnlineUser(userId));
        dispatch(updateUserStatus({ userId, isOnline: false, lastSeen: new Date() }));
      });

      // Group events
      socket.on('group:message', ({ message }) => {
        dispatch(receiveGroupMessage({ message }));
        
        if (activeGroup?._id !== message.group) {
          dispatch(addNotification({
            type: 'group_message',
            title: `New message in group`,
            content: `${message.sender.name}: ${message.content}`,
            sender: message.sender,
            groupId: message.group,
          }));
        }
      });

      socket.on('group:typing', ({ userId, isTyping }) => {
        dispatch(setTyping({ userId, isTyping }));
      });

      // Call events
      socket.on('call:incoming', ({ call }) => {
        dispatch(setIncomingCall(call));
        
        // Play ringtone
        const audio = new Audio('/ringtone.mp3');
        audio.loop = true;
        audio.play().catch(() => {});
        
        // Store audio reference to stop later
        window.ringtoneAudio = audio;
      });

      socket.on('call:accepted', ({ callId }) => {
        dispatch(setCallStarted({ callType: 'video' }));
        
        // Stop ringtone
        if (window.ringtoneAudio) {
          window.ringtoneAudio.pause();
          window.ringtoneAudio = null;
        }
      });

      socket.on('call:rejected', ({ callId, reason }) => {
        dispatch(setCallEnded());
        toast.error(`Call ${reason === 'busy' ? 'busy' : 'rejected'}`);
        
        // Stop ringtone
        if (window.ringtoneAudio) {
          window.ringtoneAudio.pause();
          window.ringtoneAudio = null;
        }
      });

      socket.on('call:ended', ({ callId, duration }) => {
        dispatch(setCallEnded());
        
        // Stop ringtone
        if (window.ringtoneAudio) {
          window.ringtoneAudio.pause();
          window.ringtoneAudio = null;
        }
      });

      // WebRTC signaling
      socket.on('call:offer', ({ callId, offer, from }) => {
        // Handle in CallModal component
      });

      socket.on('call:answer', ({ callId, answer, from }) => {
        // Handle in CallModal component
      });

      socket.on('call:ice-candidate', ({ callId, candidate, from }) => {
        // Handle in CallModal component
      });

      // Notification events
      socket.on('notification:message', ({ message, sender }) => {
        dispatch(addNotification({
          type: 'message',
          title: `New message from ${sender.name}`,
          content: message.content,
          sender,
        }));
      });

      socket.on('notification:mention', ({ message, groupId }) => {
        dispatch(addNotification({
          type: 'mention',
          title: 'You were mentioned',
          content: `${message.sender.name} mentioned you`,
          sender: message.sender,
          groupId,
        }));
      });

      return () => {
        socket.disconnect();
        socketRef.current = null;
      };
    }
  }, [isAuthenticated, token, dispatch, activeChat, activeGroup]);

  // Socket methods
  const joinChat = useCallback((userId) => {
    socketRef.current?.emit('chat:join', { userId });
  }, []);

  const leaveChat = useCallback((userId) => {
    socketRef.current?.emit('chat:leave', { userId });
  }, []);

  const sendMessage = useCallback((data, callback) => {
    socketRef.current?.emit('message:send', data, callback);
  }, []);

  const startTyping = useCallback((recipient) => {
    socketRef.current?.emit('typing:start', { recipient });
  }, []);

  const stopTyping = useCallback((recipient) => {
    socketRef.current?.emit('typing:stop', { recipient });
  }, []);

  const joinGroup = useCallback((groupId) => {
    socketRef.current?.emit('group:join', { groupId });
  }, []);

  const leaveGroup = useCallback((groupId) => {
    socketRef.current?.emit('group:leave', { groupId });
  }, []);

  const sendGroupMessage = useCallback((data, callback) => {
    socketRef.current?.emit('group:message', data, callback);
  }, []);

  const initiateCall = useCallback((data, callback) => {
    socketRef.current?.emit('call:initiate', data, callback);
  }, []);

  const acceptCall = useCallback((callId, callback) => {
    socketRef.current?.emit('call:accept', { callId }, callback);
  }, []);

  const rejectCall = useCallback((callId, reason, callback) => {
    socketRef.current?.emit('call:reject', { callId, reason }, callback);
  }, []);

  const endCall = useCallback((callId, duration, callback) => {
    socketRef.current?.emit('call:end', { callId, duration }, callback);
  }, []);

  const sendCallOffer = useCallback((callId, offer, to) => {
    socketRef.current?.emit('call:offer', { callId, offer, to });
  }, []);

  const sendCallAnswer = useCallback((callId, answer, to) => {
    socketRef.current?.emit('call:answer', { callId, answer, to });
  }, []);

  const sendIceCandidate = useCallback((callId, candidate, to) => {
    socketRef.current?.emit('call:ice-candidate', { callId, candidate, to });
  }, []);

  const joinRandomChat = useCallback((data, callback) => {
    socketRef.current?.emit('random:join', data, callback);
  }, []);

  const sendRandomMessage = useCallback((roomId, content, callback) => {
    socketRef.current?.emit('random:message', { roomId, content }, callback);
  }, []);

  const skipRandomChat = useCallback((callback) => {
    socketRef.current?.emit('random:skip', callback);
  }, []);

  const leaveRandomChat = useCallback((callback) => {
    socketRef.current?.emit('random:leave', callback);
  }, []);

  const joinRoom = useCallback((roomId) => {
    socketRef.current?.emit('room:join', { roomId });
  }, []);

  const leaveRoom = useCallback((roomId) => {
    socketRef.current?.emit('room:leave', { roomId });
  }, []);

  const value = {
    socket: socketRef.current,
    joinChat,
    leaveChat,
    sendMessage,
    startTyping,
    stopTyping,
    joinGroup,
    leaveGroup,
    sendGroupMessage,
    initiateCall,
    acceptCall,
    rejectCall,
    endCall,
    sendCallOffer,
    sendCallAnswer,
    sendIceCandidate,
    joinRandomChat,
    sendRandomMessage,
    skipRandomChat,
    leaveRandomChat,
    joinRoom,
    leaveRoom,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;
