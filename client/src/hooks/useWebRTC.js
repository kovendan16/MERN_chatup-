import { useRef, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SimplePeer from 'simple-peer';
import {
  setLocalStream,
  setRemoteStream,
  setScreenStream,
  setPeerConnection,
  setScreenSharing,
} from '../redux/slices/callSlice';
import { useSocket } from './useSocket';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export const useWebRTC = () => {
  const dispatch = useDispatch();
  const { sendCallOffer, sendCallAnswer, sendIceCandidate } = useSocket();
  const { localStream, remoteStream, peerConnection, isScreenSharing } = useSelector(
    (state) => state.call
  );
  
  const peerRef = useRef(null);

  // Initialize local stream
  const initializeLocalStream = useCallback(async (video = true, audio = true) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: video ? { width: 1280, height: 720 } : false,
        audio: audio ? {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        } : false,
      });
      
      dispatch(setLocalStream(stream));
      return stream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw error;
    }
  }, [dispatch]);

  // Stop local stream
  const stopLocalStream = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      dispatch(setLocalStream(null));
    }
  }, [localStream, dispatch]);

  // Create peer (for caller)
  const createPeer = useCallback((stream, userToCall, callId) => {
    const peer = new SimplePeer({
      initiator: true,
      trickle: false,
      stream,
      config: ICE_SERVERS,
    });

    peer.on('signal', (signal) => {
      sendCallOffer(callId, signal, userToCall);
    });

    peer.on('stream', (stream) => {
      dispatch(setRemoteStream(stream));
    });

    peer.on('error', (err) => {
      console.error('Peer error:', err);
    });

    peer.on('close', () => {
      dispatch(setRemoteStream(null));
    });

    peerRef.current = peer;
    dispatch(setPeerConnection(peer));

    return peer;
  }, [dispatch, sendCallOffer]);

  // Add peer (for callee)
  const addPeer = useCallback((incomingSignal, stream, callId, callerId) => {
    const peer = new SimplePeer({
      initiator: false,
      trickle: false,
      stream,
      config: ICE_SERVERS,
    });

    peer.on('signal', (signal) => {
      sendCallAnswer(callId, signal, callerId);
    });

    peer.on('stream', (stream) => {
      dispatch(setRemoteStream(stream));
    });

    peer.on('error', (err) => {
      console.error('Peer error:', err);
    });

    peer.on('close', () => {
      dispatch(setRemoteStream(null));
    });

    peer.signal(incomingSignal);

    peerRef.current = peer;
    dispatch(setPeerConnection(peer));

    return peer;
  }, [dispatch, sendCallAnswer]);

  // Handle incoming answer
  const handleAnswer = useCallback((answer) => {
    if (peerRef.current) {
      peerRef.current.signal(answer);
    }
  }, []);

  // Handle ICE candidate
  const handleIceCandidate = useCallback((candidate) => {
    if (peerRef.current) {
      peerRef.current.signal({ candidate });
    }
  }, []);

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        return audioTrack.enabled;
      }
    }
    return false;
  }, [localStream]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        return videoTrack.enabled;
      }
    }
    return false;
  }, [localStream]);

  // Start screen sharing
  const startScreenShare = useCallback(async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' },
        audio: false,
      });

      dispatch(setScreenStream(screenStream));
      dispatch(setScreenSharing(true));

      // Replace video track in peer connection
      if (peerRef.current && localStream) {
        const screenTrack = screenStream.getVideoTracks()[0];
        const sender = peerRef.current._pc
          .getSenders()
          .find((s) => s.track && s.track.kind === 'video');
        
        if (sender) {
          sender.replaceTrack(screenTrack);
        }

        // Handle screen share end
        screenTrack.onended = () => {
          stopScreenShare();
        };
      }

      return screenStream;
    } catch (error) {
      console.error('Error starting screen share:', error);
      throw error;
    }
  }, [dispatch, localStream]);

  // Stop screen sharing
  const stopScreenShare = useCallback(() => {
    if (localStream && peerRef.current) {
      const videoTrack = localStream.getVideoTracks()[0];
      const sender = peerRef.current._pc
        .getSenders()
        .find((s) => s.track && s.track.kind === 'video');
      
      if (sender && videoTrack) {
        sender.replaceTrack(videoTrack);
      }
    }

    dispatch(setScreenSharing(false));
  }, [dispatch, localStream]);

  // End call
  const endCall = useCallback(() => {
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }

    stopLocalStream();
    dispatch(setRemoteStream(null));
    dispatch(setScreenStream(null));
    dispatch(setScreenSharing(false));
    dispatch(setPeerConnection(null));
  }, [dispatch, stopLocalStream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endCall();
    };
  }, [endCall]);

  return {
    initializeLocalStream,
    stopLocalStream,
    createPeer,
    addPeer,
    handleAnswer,
    handleIceCandidate,
    toggleMute,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    endCall,
  };
};

export default useWebRTC;
