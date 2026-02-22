import { useSelector, useDispatch } from 'react-redux';
import {
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Shield,
  Trash2,
  LogOut,
} from 'lucide-react';
import {
  toggleTheme,
  toggleSound,
  toggleDesktopNotifications,
} from '../redux/slices/uiSlice';
import { logout } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';

const Settings = () => {
  const dispatch = useDispatch();
  const { theme, soundEnabled, desktopNotifications } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const handleRequestDesktopNotifications = async () => {
    if (!('Notification' in window)) {
      toast.error('Notifications not supported in this browser');
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      dispatch(toggleDesktopNotifications());
      toast.success('Desktop notifications enabled');
    } else {
      toast.error('Permission denied');
    }
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      dispatch(logout());
    }
  };

  const settingsGroups = [
    {
      title: 'Appearance',
      items: [
        {
          icon: theme === 'dark' ? Sun : Moon,
          label: theme === 'dark' ? 'Light Mode' : 'Dark Mode',
          description: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`,
          action: () => dispatch(toggleTheme()),
          value: theme === 'dark',
        },
      ],
    },
    {
      title: 'Notifications',
      items: [
        {
          icon: soundEnabled ? Volume2 : VolumeX,
          label: soundEnabled ? 'Sound On' : 'Sound Off',
          description: 'Play sound for new messages',
          action: () => dispatch(toggleSound()),
          value: soundEnabled,
        },
        {
          icon: desktopNotifications ? Bell : BellOff,
          label: desktopNotifications ? 'Desktop Notifications On' : 'Desktop Notifications Off',
          description: 'Show desktop notifications',
          action: handleRequestDesktopNotifications,
          value: desktopNotifications,
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          icon: Shield,
          label: 'Privacy & Security',
          description: 'Manage your privacy settings',
          action: () => toast.info('Coming soon'),
        },
        {
          icon: Trash2,
          label: 'Delete Account',
          description: 'Permanently delete your account',
          action: () => toast.info('Coming soon'),
          danger: true,
        },
      ],
    },
  ];

  return (
    <div className="h-full overflow-y-auto bg-gray-50 dark:bg-dark-300 p-4">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Settings</h2>

        {settingsGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="mb-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3 px-2">
              {group.title}
            </h3>
            <div className="bg-white dark:bg-dark-200 rounded-2xl overflow-hidden">
              {group.items.map((item, itemIndex) => (
                <button
                  key={itemIndex}
                  onClick={item.action}
                  className={`w-full flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors ${
                    itemIndex !== group.items.length - 1 ? 'border-b border-gray-100 dark:border-gray-700' : ''
                  }`}
                >
                  <div className={`p-2 rounded-lg ${item.danger ? 'bg-red-100 text-red-600' : 'bg-gray-100 dark:bg-dark-100 text-gray-600 dark:text-gray-400'}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className={`font-medium ${item.danger ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                      {item.label}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                  </div>
                  {item.value !== undefined && (
                    <div className={`w-12 h-6 rounded-full transition-colors ${item.value ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                      <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${item.value ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>

        {/* App Info */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>Text Me Up v1.0.0</p>
          <p className="mt-1">Made with ❤️ for secure communication</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
