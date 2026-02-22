import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, X, MessageSquare, Clock } from 'lucide-react';
import { searchMessages, clearSearchResults } from '../../redux/slices/chatSlice';
import { searchUsers } from '../../redux/slices/userSlice';
import { Avatar } from '../common/Avatar';
import { Modal } from '../common/Modal';

const SearchModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  
  const { searchResults: messageResults } = useSelector((state) => state.chat);
  const { searchResults: userResults } = useSelector((state) => state.user);

  useEffect(() => {
    if (query.trim().length >= 2) {
      if (activeTab === 'all' || activeTab === 'messages') {
        dispatch(searchMessages(query));
      }
      if (activeTab === 'all' || activeTab === 'users') {
        dispatch(searchUsers(query));
      }
    } else {
      dispatch(clearSearchResults());
    }
  }, [query, activeTab, dispatch]);

  const handleUserClick = (userId) => {
    navigate(`/chat/${userId}`);
    onClose();
  };

  const handleMessageClick = (message) => {
    const chatId = message.recipient || message.sender._id;
    navigate(`/chat/${chatId}`);
    onClose();
  };

  const hasResults = userResults.length > 0 || messageResults.length > 0;

  return (
    <Modal isOpen={true} onClose={onClose} title="Search" size="lg">
      <div className="p-4">
        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search messages, users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {['all', 'users', 'messages'].map((tab) => (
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
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto">
          {query.trim().length < 2 ? (
            <div className="text-center py-8 text-gray-500">
              <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Start typing to search</p>
            </div>
          ) : !hasResults ? (
            <div className="text-center py-8 text-gray-500">
              <p>No results found for "{query}"</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Users */}
              {(activeTab === 'all' || activeTab === 'users') && userResults.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                    Users
                  </h3>
                  <div className="space-y-1">
                    {userResults.map((user) => (
                      <button
                        key={user._id}
                        onClick={() => handleUserClick(user._id)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-100 transition-colors text-left"
                      >
                        <Avatar src={user.avatar} name={user.name} size="md" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {user.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {user.status || 'Hey there!'}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages */}
              {(activeTab === 'all' || activeTab === 'messages') && messageResults.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                    Messages
                  </h3>
                  <div className="space-y-1">
                    {messageResults.map((message) => (
                      <button
                        key={message._id}
                        onClick={() => handleMessageClick(message)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-100 transition-colors text-left"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                          <MessageSquare className="w-5 h-5 text-primary-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white">
                            {message.sender.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            {message.content}
                          </p>
                        </div>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(message.createdAt).toLocaleDateString()}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default SearchModal;
