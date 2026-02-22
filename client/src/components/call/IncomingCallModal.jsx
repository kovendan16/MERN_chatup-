import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Phone, PhoneOff, Video, Mic } from 'lucide-react';
import {
  clearIncomingCall,
  setCallStarted,
} from '../../redux/slices/callSlice';
import { useSocket } from '../../hooks/useSocket';
import { Avatar } from '../common/Avatar';

const IncomingCallModal = () => {
  const dispatch = useDispatch();
  const { acceptCall, rejectCall } = useSocket();
  const { incomingCall } = useSelector((state) => state.call);
  const { user } = useSelector((state) => state.auth);

  // Play ringtone
  useEffect(() => {
    if (incomingCall) {
      // Ringtone is played in socket handler
      return () => {
        // Stop ringtone on cleanup
        if (window.ringtoneAudio) {
          window.ringtoneAudio.pause();
          window.ringtoneAudio = null;
        }
      };
    }
  }, [incomingCall]);

  const handleAccept = () => {
    acceptCall(incomingCall._id);
    dispatch(setCallStarted({ callType: incomingCall.callType, isGroupCall: incomingCall.isGroupCall }));
    dispatch(clearIncomingCall());
  };

  const handleReject = () => {
    rejectCall(incomingCall._id, 'rejected');
    dispatch(clearIncomingCall());
  };

  if (!incomingCall) return null;

  const caller = incomingCall.caller;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-white dark:bg-dark-200 rounded-3xl p-8 max-w-sm w-full mx-4 text-center animate-scale-in">
        {/* Caller Info */}
        <div className="mb-6">
          <Avatar
            src={caller?.avatar}
            name={caller?.name}
            size="2xl"
            className="mx-auto mb-4"
          />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            {caller?.name || 'Unknown'}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 flex items-center justify-center gap-2">
            {incomingCall.callType === 'video' ? (
              <>
                <Video className="w-4 h-4" />
                Incoming video call
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Incoming audio call
              </>
            )}
          </p>
        </div>

        {/* Ringing Animation */}
        <div className="flex justify-center gap-1 mb-8">
          <span className="w-3 h-3 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-3 h-3 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-3 h-3 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-6">
          <button
            onClick={handleReject}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center text-white hover:bg-red-600 transition-colors">
              <PhoneOff className="w-8 h-8" />
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Decline</span>
          </button>
          
          <button
            onClick={handleAccept}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-white hover:bg-green-600 transition-colors">
              <Phone className="w-8 h-8" />
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Accept</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default IncomingCallModal;
