import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Monitor,
  Phone,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import {
  setCallEnded,
  toggleMute,
  toggleVideo,
  incrementCallDuration,
  setCallTimer,
} from '../../redux/slices/callSlice';
import { useWebRTC } from '../../hooks/useWebRTC';
import { useSocket } from '../../hooks/useSocket';

const CallModal = () => {
  const dispatch = useDispatch();
  const { endCall, initializeLocalStream, toggleMute: webRTCToggleMute, toggleVideo: webRTCToggleVideo, startScreenShare, stopScreenShare } = useWebRTC();
  const { endCall: endSocketCall } = useSocket();
  
  const {
    isInCall,
    callType,
    isGroupCall,
    localStream,
    remoteStream,
    isMuted,
    isVideoOff,
    isScreenSharing,
    callDuration,
    callTimer,
  } = useSelector((state) => state.call);
  
  const { user } = useSelector((state) => state.auth);
  const [isMinimized, setIsMinimized] = useState(false);
  
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Initialize stream on call start
  useEffect(() => {
    if (isInCall && !localStream) {
      initializeLocalStream(callType === 'video', true);
    }
  }, [isInCall, callType, localStream, initializeLocalStream]);

  // Set up video elements
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [localStream, remoteStream]);

  // Timer
  useEffect(() => {
    if (isInCall && !callTimer) {
      const timer = setInterval(() => {
        dispatch(incrementCallDuration());
      }, 1000);
      dispatch(setCallTimer(timer));
    }
    return () => {
      if (callTimer) {
        clearInterval(callTimer);
      }
    };
  }, [isInCall, callTimer, dispatch]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    endSocketCall('call-id', callDuration);
    endCall();
    dispatch(setCallEnded());
  };

  const handleToggleMute = () => {
    webRTCToggleMute();
    dispatch(toggleMute());
  };

  const handleToggleVideo = () => {
    webRTCToggleVideo();
    dispatch(toggleVideo());
  };

  const handleScreenShare = async () => {
    if (isScreenSharing) {
      stopScreenShare();
    } else {
      await startScreenShare();
    }
  };

  if (!isInCall) return null;

  if (isMinimized) {
    return (
      <div className="fixed bottom-20 right-4 z-50 bg-dark-200 rounded-xl shadow-2xl overflow-hidden">
        <div className="relative w-48 h-36">
          <video
            ref={remoteVideoRef || localVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-2 left-2 bg-black/50 rounded-lg px-2 py-1 text-white text-xs">
            {formatDuration(callDuration)}
          </div>
          <button
            onClick={() => setIsMinimized(false)}
            className="absolute top-2 right-2 p-1 bg-black/50 rounded-lg text-white"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-dark-400">
      {/* Videos */}
      <div className="relative h-full">
        {/* Remote Video (Main) */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />
        
        {/* Local Video (Picture in Picture) */}
        <div className="absolute top-4 right-4 w-48 h-36 rounded-xl overflow-hidden shadow-lg">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover video-mirror"
          />
        </div>

        {/* Call Info */}
        <div className="absolute top-4 left-4 text-white">
          <h3 className="text-lg font-semibold">
            {isGroupCall ? 'Group Call' : 'Call in progress'}
          </h3>
          <p className="text-sm opacity-80">{formatDuration(callDuration)}</p>
        </div>

        {/* Minimize Button */}
        <button
          onClick={() => setIsMinimized(true)}
          className="absolute top-4 right-56 p-2 bg-black/50 rounded-lg text-white"
        >
          <Minimize2 className="w-5 h-5" />
        </button>

        {/* Controls */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
          <button
            onClick={handleToggleMute}
            className={`p-4 rounded-full ${isMuted ? 'bg-red-500' : 'bg-gray-600'} text-white hover:opacity-90 transition-opacity`}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>
          
          {callType === 'video' && (
            <>
              <button
                onClick={handleToggleVideo}
                className={`p-4 rounded-full ${isVideoOff ? 'bg-red-500' : 'bg-gray-600'} text-white hover:opacity-90 transition-opacity`}
              >
                {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
              </button>
              
              <button
                onClick={handleScreenShare}
                className={`p-4 rounded-full ${isScreenSharing ? 'bg-primary-500' : 'bg-gray-600'} text-white hover:opacity-90 transition-opacity`}
              >
                <Monitor className="w-6 h-6" />
              </button>
            </>
          )}
          
          <button
            onClick={handleEndCall}
            className="p-4 rounded-full bg-red-500 text-white hover:opacity-90 transition-opacity"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CallModal;
