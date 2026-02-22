import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Shuffle, MessageSquare, PhoneOff, Flag, ArrowRight, Users } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import { Avatar } from '../components/common/Avatar';
import toast from 'react-hot-toast';

const RandomChat = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { joinRandomChat, sendRandomMessage, skipRandomChat, leaveRandomChat } = useSocket();
  
  const [status, setStatus] = useState('idle'); // idle, waiting, matched, disconnected
  const [partner, setPartner] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Listen for socket events
    const handleMatched = ({ roomId }) => {
      setRoomId(roomId);
      setStatus('matched');
      toast.success('Matched with a stranger!');
    };

    const handleWaiting = () => {
      setStatus('waiting');
    };

    const handleMessage = ({ content, from }) => {
      setMessages(prev => [...prev, { content, from, timestamp: new Date() }]);
    };

    const handleSkipped = () => {
      setStatus('disconnected');
      setPartner(null);
      setMessages([]);
      toast.info('Partner skipped');
    };

    const handleLeft = () => {
      setStatus('disconnected');
      setPartner(null);
      setMessages([]);
      toast.info('Partner disconnected');
    };

    // Add event listeners
    // Note: These would be attached in the socket provider

    return () => {
      leaveRandomChat();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleStart = () => {
    setMessages([]);
    joinRandomChat({}, (response) => {
      if (!response.success) {
        toast.error(response.error || 'Failed to join random chat');
      }
    });
  };

  const handleSend = () => {
    if (!inputMessage.trim() || !roomId) return;
    
    sendRandomMessage(roomId, inputMessage, (response) => {
      if (response.success) {
        setMessages(prev => [...prev, { content: inputMessage, from: user._id, timestamp: new Date() }]);
        setInputMessage('');
      }
    });
  };

  const handleSkip = () => {
    skipRandomChat(() => {
      setStatus('waiting');
      setMessages([]);
      handleStart();
    });
  };

  const handleDisconnect = () => {
    leaveRandomChat(() => {
      setStatus('idle');
      setPartner(null);
      setRoomId(null);
      setMessages([]);
    });
  };

  const handleReport = () => {
    toast.info('Report feature coming soon');
  };

  if (status === 'idle') {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-dark-300 p-8">
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mb-6 shadow-glow">
          <Shuffle className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Random Chat
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-center max-w-md mb-8">
          Chat anonymously with random people from around the world. Your identity is kept secret.
        </p>
        <button
          onClick={handleStart}
          className="px-8 py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors flex items-center gap-2"
        >
          <Users className="w-5 h-5" />
          Start Chatting
        </button>
        <div className="mt-8 flex gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            Anonymous
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            Secure
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            Fun
          </span>
        </div>
      </div>
    );
  }

  if (status === 'waiting') {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-dark-300">
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full border-4 border-primary-200 dark:border-primary-900/30" />
          <div className="absolute inset-0 w-24 h-24 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
          <Users className="absolute inset-0 m-auto w-8 h-8 text-primary-500" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Looking for someone...
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          We're finding a random chat partner for you
        </p>
        <button
          onClick={handleDisconnect}
          className="mt-8 px-6 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-dark-300">
      {/* Header */}
      <div className="h-16 bg-white dark:bg-dark-200 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-dark-100 flex items-center justify-center">
            <span className="text-lg">👤</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Anonymous</h3>
            <p className="text-sm text-green-500">Online</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSkip}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100 text-gray-600"
            title="Skip"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={handleReport}
            className="p-2 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-500"
            title="Report"
          >
            <Flag className="w-5 h-5" />
          </button>
          <button
            onClick={handleDisconnect}
            className="p-2 rounded-lg hover:bg-red-50 text-red-500"
            title="Disconnect"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-center py-4">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400 rounded-full text-sm">
            <span className="w-2 h-2 bg-yellow-500 rounded-full" />
            Remember to be respectful and kind
          </span>
        </div>
        
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.from === user._id ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                msg.from === user._id
                  ? 'bg-primary-500 text-white rounded-br-md'
                  : 'bg-white dark:bg-dark-200 text-gray-900 dark:text-white rounded-bl-md'
              }`}
            >
              <p>{msg.content}</p>
              <span className="text-xs opacity-70 mt-1">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white dark:bg-dark-200 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
          />
          <button
            onClick={handleSend}
            disabled={!inputMessage.trim()}
            className="p-3 rounded-full bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RandomChat;
