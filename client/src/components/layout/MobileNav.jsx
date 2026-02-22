import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  MessageSquare,
  Users,
  Phone,
  UserCircle,
  Shuffle,
} from 'lucide-react';

const MobileNav = () => {
  const { totalUnread } = useSelector((state) => state.chat);

  const navItems = [
    { path: '/', icon: MessageSquare, label: 'Chats', badge: totalUnread },
    { path: '/groups', icon: Users, label: 'Groups' },
    { path: '/calls', icon: Phone, label: 'Calls' },
    { path: '/contacts', icon: UserCircle, label: 'Contacts' },
    { path: '/random-chat', icon: Shuffle, label: 'Random' },
  ];

  return (
    <nav className="bg-white dark:bg-dark-200 border-t border-gray-200 dark:border-gray-700 safe-area-bottom">
      <ul className="flex justify-around items-center h-16">
        {navItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className={({ isActive }) => `
                flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors
                ${isActive
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 dark:text-gray-400'
                }
              `}
            >
              <div className="relative">
                <item.icon className="w-6 h-6" />
                {item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-xs mt-1 font-medium">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default MobileNav;
