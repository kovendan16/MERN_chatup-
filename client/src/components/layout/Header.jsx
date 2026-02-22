import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  UserPlus,
  Info,
} from 'lucide-react';
import { setSidebarOpen } from '../../redux/slices/uiSlice';
import { setActiveChat } from '../../redux/slices/chatSlice';
import { setActiveGroup } from '../../redux/slices/groupSlice';
import { Avatar } from '../common/Avatar';
import SearchModal from '../chat/SearchModal';
import NotificationsModal from './NotificationsModal';

const Header = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { isMobile, sidebarOpen, notifications } = useSelector((state) => state.ui);
  const { activeChat } = useSelector((state) => state.chat);
  const { activeGroup } = useSelector((state) => state.group);
  const { users } = useSelector((state) => state.user);
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const unreadNotifications = notifications.filter(n => !n.read).length;

  // Get active chat user info
  const activeUser = activeChat ? users.find(u => u._id === activeChat) : null;

  const handleBack = () => {
    if (activeChat) {
      dispatch(setActiveChat(null));
    } else if (activeGroup) {
      dispatch(setActiveGroup(null));
    }
    navigate(-1);
  };

  // Determine header content based on route
  const isChatRoute = location.pathname.startsWith('/chat/');
  const isGroupRoute = location.pathname.startsWith('/groups/') && location.pathname !== '/groups';
  const showChatHeader = isChatRoute || isGroupRoute || (isMobile && (activeChat || activeGroup));

  if (showChatHeader && (activeUser || activeGroup)) {
    return (
      <header className="h-16 bg-white dark:bg-dark-200 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          
          <Avatar
            src={activeUser?.avatar || activeGroup?.avatar}
            name={activeUser?.name || activeGroup?.name}
            size="md"
            isOnline={activeUser?.isOnline}
            showStatus={!!activeUser}
          />
          
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              {activeUser?.name || activeGroup?.name}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {activeUser?.isOnline
                ? 'Online'
                : activeUser?.lastSeen
                ? `Last seen ${new Date(activeUser.lastSeen).toLocaleTimeString()}`
                : activeGroup
                ? `${activeGroup.members?.length || 0} members`
                : 'Offline'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => {/* TODO: Start audio call */}}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
          >
            <Phone className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={() => {/* TODO: Start video call */}}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
          >
            <Video className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={() => setShowOptions(!showOptions)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100 relative"
          >
            <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            
            {showOptions && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-dark-200 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                <button className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-100 flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add to contacts
                </button>
                <button className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-100 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  View profile
                </button>
              </div>
            )}
          </button>
        </div>

        {/* Modals */}
        {showSearch && <SearchModal onClose={() => setShowSearch(false)} />}
        {showNotifications && <NotificationsModal onClose={() => setShowNotifications(false)} />}
      </header>
    );
  }

  return (
    <header className="h-16 bg-white dark:bg-dark-200 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        {!sidebarOpen && (
          <button
            onClick={() => dispatch(setSidebarOpen(true))}
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
          >
            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        )}
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white capitalize">
          {location.pathname === '/' ? 'Chats' : location.pathname.slice(1).replace(/-/g, ' ')}
        </h1>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => setShowSearch(true)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
        >
          <Search className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={() => setShowNotifications(true)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100 relative"
        >
          <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
              {unreadNotifications > 99 ? '99+' : unreadNotifications}
            </span>
          )}
        </button>
      </div>

      {/* Modals */}
      {showSearch && <SearchModal onClose={() => setShowSearch(false)} />}
      {showNotifications && <NotificationsModal onClose={() => setShowNotifications(false)} />}
    </header>
  );
};

export default Header;
