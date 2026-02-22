import { MessageSquare, Users, Phone, Shield } from 'lucide-react';
import { useSelector } from 'react-redux';

const EmptyState = () => {
  const { user } = useSelector((state) => state.auth);

  const features = [
    {
      icon: MessageSquare,
      title: 'Private Messaging',
      description: 'Send secure messages to your contacts',
    },
    {
      icon: Users,
      title: 'Group Chats',
      description: 'Create groups and chat with multiple people',
    },
    {
      icon: Phone,
      title: 'Video Calls',
      description: 'Make high-quality video and audio calls',
    },
    {
      icon: Shield,
      title: 'End-to-End Encryption',
      description: 'Your messages are always secure',
    },
  ];

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center">
      <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mb-6 shadow-glow">
        <MessageSquare className="w-12 h-12 text-white" />
      </div>
      
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Welcome, {user?.name?.split(' ')[0]}!
      </h2>
      
      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md">
        Select a chat from the sidebar or search for users to start messaging.
      </p>

      <div className="grid grid-cols-2 gap-4 max-w-lg">
        {features.map((feature, index) => (
          <div
            key={index}
            className="p-4 rounded-xl bg-white dark:bg-dark-200 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
          >
            <feature.icon className="w-8 h-8 text-primary-500 mb-3 mx-auto" />
            <h3 className="font-medium text-gray-900 dark:text-white mb-1">
              {feature.title}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmptyState;
