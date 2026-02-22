import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, MoreVertical } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Avatar } from '../common/Avatar';
import { searchUsers } from '../../redux/slices/userSlice';
import { setActiveChat } from '../../redux/slices/chatSlice';

const ChatList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { messages, unreadCount } = useSelector((state) => state.chat);
  const { users, searchResults } = useSelector((state) => state.user);
  const { onlineUsers } = useSelector((state) => state.chat);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Get unique chat partners from messages
  const chatPartners = Object.keys(messages).map(userId => {
    const userMessages = messages[userId] || [];
    const lastMessage = userMessages[userMessages.length - 1];
    const partner = users.find(u => u._id === userId);
    
    return {
      _id: userId,
      ...partner,
      lastMessage,
      unreadCount: unreadCount[userId] || 0,
      isOnline: onlineUsers.includes(userId),
    };
  }).sort((a, b) => {
    const aTime = a.lastMessage?.createdAt || 0;
    const bTime = b.lastMessage?.createdAt || 0;
    return new Date(bTime) - new Date(aTime);
  });

  // Search users
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      dispatch(searchUsers(searchQuery));
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  }, [searchQuery, dispatch]);

  const handleUserClick = (userId) => {
    dispatch(setActiveChat(userId));
    navigate(`/chat/${userId}`);
    setSearchQuery('');
    setShowSearchResults(false);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Chats</h2>
          <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100">
            <Plus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Search Results */}
      {showSearchResults ? (
        <div className="flex-1 overflow-y-auto">
          <div className="p-3">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 px-3">
              Search Results
            </p>
            {searchResults.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No users found</p>
            ) : (
              searchResults.map((user) => (
                <button
                  key={user._id}
                  onClick={() => handleUserClick(user._id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-100 transition-colors"
                >
                  <Avatar
                    src={user.avatar}
                    name={user.name}
                    size="md"
                    isOnline={user.isOnline}
                    showStatus
                  />
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {user.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {user.status || 'Hey there!'}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Chat List */
        <div className="flex-1 overflow-y-auto">
          {chatPartners.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
              <p className="mb-2">No conversations yet</p>
              <p className="text-sm">Search for users to start chatting</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {chatPartners.map((partner) => (
                <button
                  key={partner._id}
                  onClick={() => handleUserClick(partner._id)}
                  className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors"
                >
                  <Avatar
                    src={partner.avatar}
                    name={partner.name}
                    size="md"
                    isOnline={partner.isOnline}
                    showStatus
                  />
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {partner.name}
                      </p>
                      {partner.lastMessage && (
                        <span className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(partner.lastMessage.createdAt), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className={`text-sm truncate ${partner.unreadCount > 0 ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                        {partner.lastMessage?.isDeleted 
                          ? 'This message has been deleted'
                          : partner.lastMessage?.content || 'Start a conversation'}
                      </p>
                      {partner.unreadCount > 0 && (
                        <span className="ml-2 bg-primary-500 text-white text-xs font-medium min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center">
                          {partner.unreadCount > 99 ? '99+' : partner.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatList;
