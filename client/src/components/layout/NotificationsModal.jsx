import { useDispatch, useSelector } from 'react-redux';
import { X, Check, MessageSquare, Phone, Users, AtSign } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
  clearNotifications,
} from '../../redux/slices/uiSlice';

const NotificationsModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const { notifications } = useSelector((state) => state.ui);

  const getIcon = (type) => {
    switch (type) {
      case 'message':
        return <MessageSquare className="w-5 h-5 text-primary-500" />;
      case 'call':
        return <Phone className="w-5 h-5 text-green-500" />;
      case 'group_message':
        return <Users className="w-5 h-5 text-secondary-500" />;
      case 'mention':
        return <AtSign className="w-5 h-5 text-orange-500" />;
      default:
        return <MessageSquare className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-dark-200 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Notifications
          </h2>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={() => dispatch(markAllNotificationsRead())}
                className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="overflow-y-auto h-[calc(100%-64px)]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
              <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`
                    p-4 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors
                    ${!notification.read ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}
                  `}
                >
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-dark-100 flex items-center justify-center flex-shrink-0">
                    {getIcon(notification.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                      {notification.content}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {!notification.read && (
                      <button
                        onClick={() => dispatch(markNotificationRead(notification.id))}
                        className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-200"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4 text-gray-500" />
                      </button>
                    )}
                    <button
                      onClick={() => dispatch(removeNotification(notification.id))}
                      className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-200"
                      title="Remove"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-200">
            <button
              onClick={() => dispatch(clearNotifications())}
              className="w-full py-2 text-center text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              Clear all notifications
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsModal;
