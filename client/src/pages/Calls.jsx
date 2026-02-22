import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Phone, Video, PhoneIncoming, PhoneOutgoing, PhoneMissed, Clock, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fetchCallHistory, fetchMissedCalls } from '../redux/slices/callSlice';
import { Avatar } from '../components/common/Avatar';
import toast from 'react-hot-toast';
import axios from 'axios';

const Calls = () => {
  const dispatch = useDispatch();
  const { callHistory, missedCalls } = useSelector((state) => state.call);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    dispatch(fetchCallHistory());
    dispatch(fetchMissedCalls());
  }, [dispatch]);

  const getCallIcon = (call) => {
    if (call.status === 'missed') return <PhoneMissed className="w-5 h-5 text-red-500" />;
    if (call.caller._id === user?._id) return <PhoneOutgoing className="w-5 h-5 text-green-500" />;
    return <PhoneIncoming className="w-5 h-5 text-blue-500" />;
  };

  const getCallStatus = (call) => {
    if (call.status === 'missed') return 'Missed';
    if (call.status === 'rejected') return 'Declined';
    if (call.status === 'completed') {
      const mins = Math.floor(call.duration / 60);
      const secs = call.duration % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    return call.status;
  };

  const handleDeleteCall = async (callId) => {
    try {
      await axios.delete(`/api/calls/${callId}`);
      dispatch(fetchCallHistory());
      toast.success('Call record deleted');
    } catch (error) {
      toast.error('Failed to delete call record');
    }
  };

  const { user } = useSelector((state) => state.auth);
  const displayCalls = activeTab === 'missed' ? missedCalls : callHistory;

  return (
    <div className="h-full flex flex-col bg-white dark:bg-dark-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Calls</h2>
        
        {/* Tabs */}
        <div className="flex gap-2">
          {['all', 'missed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-dark-100 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-200'
              }`}
            >
              {tab}
              {tab === 'missed' && missedCalls.length > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {missedCalls.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Call List */}
      <div className="flex-1 overflow-y-auto">
        {displayCalls.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Phone className="w-12 h-12 mb-3 opacity-50" />
            <p>No calls yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {displayCalls.map((call) => {
              const otherUser = call.caller._id === user?._id ? call.recipient : call.caller;
              
              return (
                <div
                  key={call._id}
                  className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors"
                >
                  <Avatar
                    src={otherUser?.avatar}
                    name={otherUser?.name}
                    size="md"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {otherUser?.name}
                      </p>
                      {getCallIcon(call)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      {call.callType === 'video' ? (
                        <Video className="w-4 h-4" />
                      ) : (
                        <Phone className="w-4 h-4" />
                      )}
                      <span>{getCallStatus(call)}</span>
                      <span>•</span>
                      <span>{formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {/* TODO: Call back */}}
                      className="p-2 rounded-full bg-primary-100 dark:bg-primary-900/20 text-primary-600 hover:bg-primary-200"
                    >
                      {call.callType === 'video' ? (
                        <Video className="w-5 h-5" />
                      ) : (
                        <Phone className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeleteCall(call._id)}
                      className="p-2 rounded-full hover:bg-red-100 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Calls;
