import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, Phone, MessageCircle, MoreVertical, Ban } from 'lucide-react';
import { searchUsers, addContact, blockUser } from '../redux/slices/userSlice';
import { Avatar } from '../components/common/Avatar';
import toast from 'react-hot-toast';

const Contacts = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { users, searchResults } = useSelector((state) => state.user);
  const { user } = useSelector((state) => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      dispatch(searchUsers(searchQuery));
      setShowSearch(true);
    } else {
      setShowSearch(false);
    }
  }, [searchQuery, dispatch]);

  const handleAddContact = async (userId) => {
    try {
      await dispatch(addContact(userId)).unwrap();
      toast.success('Contact added');
    } catch (error) {
      toast.error(error || 'Failed to add contact');
    }
  };

  const handleBlock = async (userId) => {
    try {
      await dispatch(blockUser(userId)).unwrap();
      toast.success('User blocked');
    } catch (error) {
      toast.error(error || 'Failed to block user');
    }
  };

  const handleMessage = (userId) => {
    navigate(`/chat/${userId}`);
  };

  // Get contacts from user data
  const contacts = user?.contacts?.map(contact => {
    const contactUser = users.find(u => u._id === contact.user);
    return contactUser;
  }).filter(Boolean) || [];

  return (
    <div className="h-full flex flex-col bg-white dark:bg-dark-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Contacts</h2>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {showSearch ? (
          /* Search Results */
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Search Results</h3>
            {searchResults.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No users found</p>
            ) : (
              <div className="space-y-2">
                {searchResults.map((foundUser) => (
                  <div
                    key={foundUser._id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-dark-100"
                  >
                    <Avatar src={foundUser.avatar} name={foundUser.name} size="md" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{foundUser.name}</p>
                      <p className="text-sm text-gray-500">{foundUser.email}</p>
                    </div>
                    <button
                      onClick={() => handleAddContact(foundUser._id)}
                      className="p-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600"
                    >
                      <UserPlus className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : contacts.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <UserPlus className="w-12 h-12 mb-3 opacity-50" />
            <p>No contacts yet</p>
            <p className="text-sm">Search for users to add contacts</p>
          </div>
        ) : (
          /* Contacts List */
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {contacts.map((contact) => (
              <div
                key={contact._id}
                className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors"
              >
                <Avatar
                  src={contact.avatar}
                  name={contact.name}
                  size="md"
                  isOnline={contact.isOnline}
                  showStatus
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white">{contact.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {contact.status || 'Hey there!'}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleMessage(contact._id)}
                    className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-200"
                  >
                    <MessageCircle className="w-5 h-5 text-gray-500" />
                  </button>
                  <button
                    onClick={() => {/* TODO: Call */}}
                    className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-200"
                  >
                    <Phone className="w-5 h-5 text-gray-500" />
                  </button>
                  <button
                    onClick={() => handleBlock(contact._id)}
                    className="p-2 rounded-lg hover:bg-red-100 text-gray-500 hover:text-red-500"
                  >
                    <Ban className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Contacts;
