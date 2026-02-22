import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Video, Copy, Share2, Users, Lock, Unlock } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import { Avatar } from '../components/common/Avatar';
import toast from 'react-hot-toast';
import axios from 'axios';

const PrivateRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { joinRoom, leaveRoom } = useSocket();
  
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const response = await axios.get(`/api/rooms/${roomId}`);
        setRoom(response.data.data.room);
        setParticipants(response.data.data.room.participants || []);
        
        // Join the room
        joinRoom(roomId);
      } catch (error) {
        toast.error('Room not found or expired');
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    if (roomId) {
      fetchRoom();
    }

    return () => {
      leaveRoom(roomId);
    };
  }, [roomId, joinRoom, leaveRoom, navigate]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Join my room on Text Me Up`,
          text: `Join my private room: ${room?.name}`,
          url: window.location.href,
        });
      } catch (error) {
        // User cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <p className="text-gray-500">Room not found</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-dark-300">
      {/* Header */}
      <div className="h-16 bg-white dark:bg-dark-200 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white">{room.name}</h2>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <Users className="w-4 h-4" />
            {participants.length} participants
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
            title="Copy link"
          >
            <Copy className="w-5 h-5 text-gray-600" />
          </button>
          <button
            onClick={handleShare}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
            title="Share"
          >
            <Share2 className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Video Grid Placeholder */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
            {participants.map((participant) => (
              <div
                key={participant.user._id}
                className="aspect-video bg-dark-300 rounded-xl flex items-center justify-center"
              >
                <Avatar
                  src={participant.user.avatar}
                  name={participant.user.name}
                  size="xl"
                />
              </div>
            ))}
            {/* Empty slots */}
            {Array.from({ length: Math.max(0, 6 - participants.length) }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="aspect-video bg-gray-200 dark:bg-dark-200 rounded-xl flex items-center justify-center"
              >
                <span className="text-gray-400">Empty</span>
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-4">
            <button className="p-4 rounded-full bg-primary-500 text-white hover:bg-primary-600">
              <Video className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivateRoom;
