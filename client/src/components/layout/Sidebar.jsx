import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  MessageSquare,
  Users,
  Phone,
  UserCircle,
  Settings,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Shield,
  Shuffle,
  Video,
} from 'lucide-react';
import { toggleTheme, setSidebarOpen } from '../../redux/slices/uiSlice';
import { logout } from '../../redux/slices/authSlice';
import { Avatar } from '../common/Avatar';

const Sidebar = ({ className }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { theme, sidebarOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);
  const { totalUnread } = useSelector((state) => state.chat);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    setShowLogoutConfirm(false);
  };

  const navItems = [
    { path: '/', icon: MessageSquare, label: 'Chats', badge: totalUnread > 0 ? totalUnread : null },
    { path: '/groups', icon: Users, label: 'Groups' },
    { path: '/calls', icon: Phone, label: 'Calls' },
    { path: '/contacts', icon: UserCircle, label: 'Contacts' },
    { path: '/random-chat', icon: Shuffle, label: 'Random Chat' },
  ];

  const bottomNavItems = [
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  if (user?.role === 'admin') {
    navItems.push({ path: '/admin', icon: Shield, label: 'Admin' });
  }

  return (
    <aside className={`bg-white dark:bg-dark-200 border-r border-gray-200 dark:border-gray-700 flex flex-col ${className}`}>
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          {sidebarOpen && (
            <span className="font-bold text-xl text-gray-900 dark:text-white">
              Text Me Up
            </span>
          )}
        </div>
        {sidebarOpen && (
          <button
            onClick={() => dispatch(setSidebarOpen(false))}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors
                  ${isActive
                    ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-100'
                  }
                  ${!sidebarOpen && 'justify-center'}
                `}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && (
                  <>
                    <span className="font-medium flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="bg-primary-500 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-700">
        {/* Theme Toggle */}
        <button
          onClick={() => dispatch(toggleTheme())}
          className={`
            w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors
            text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-100
            ${!sidebarOpen && 'justify-center'}
          `}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 flex-shrink-0" />
          ) : (
            <Moon className="w-5 h-5 flex-shrink-0" />
          )}
          {sidebarOpen && <span className="font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* Settings */}
        <NavLink
          to="/settings"
          className={({ isActive }) => `
            flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors mt-1
            ${isActive
              ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400'
              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-100'
            }
            ${!sidebarOpen && 'justify-center'}
          `}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span className="font-medium">Settings</span>}
        </NavLink>

        {/* User Profile */}
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className={`
            flex items-center gap-3 px-3 py-2
            ${!sidebarOpen && 'justify-center'}
          `}>
            <NavLink to="/profile">
              <Avatar
                src={user?.avatar}
                name={user?.name}
                size="md"
                isOnline={true}
                showStatus
              />
            </NavLink>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <NavLink to="/profile">
                  <p className="font-medium text-gray-900 dark:text-white truncate">
                    {user?.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {user?.status || 'Available'}
                  </p>
                </NavLink>
              </div>
            )}
            {sidebarOpen && (
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-dark-200 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Logout
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Are you sure you want to logout?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-dark-100"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
