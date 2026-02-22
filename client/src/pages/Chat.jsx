import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';
import { fetchMessages, setActiveChat } from '../redux/slices/chatSlice';
import { searchUsers } from '../redux/slices/userSlice';
import { useSocket } from '../hooks/useSocket';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';
import EmptyState from '../components/chat/EmptyState';

const Chat = () => {
  const dispatch = useDispatch();
  const { userId } = useParams();
  const { user } = useSelector((state) => state.auth);
  const { activeChat, messages } = useSelector((state) => state.chat);
  const { isMobile } = useSelector((state) => state.ui);
  const { joinChat, leaveChat } = useSocket();

  // Set active chat from URL param
  useEffect(() => {
    if (userId) {
      dispatch(setActiveChat(userId));
      dispatch(fetchMessages({ userId }));
    } else {
      dispatch(setActiveChat(null));
    }
  }, [userId, dispatch]);

  // Join/leave socket room
  useEffect(() => {
    if (activeChat) {
      joinChat(activeChat);
      return () => leaveChat(activeChat);
    }
  }, [activeChat, joinChat, leaveChat]);

  // Show appropriate view based on screen size and active chat
  const showChatList = !isMobile || !activeChat;
  const showChatWindow = !isMobile || activeChat;

  return (
    <div className="h-full flex">
      {/* Chat List */}
      {showChatList && (
        <div className={`${isMobile && !activeChat ? 'w-full' : 'w-80'} flex-shrink-0 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-200`}>
          <ChatList />
        </div>
      )}

      {/* Chat Window */}
      {showChatWindow && (
        <div className="flex-1 bg-gray-50 dark:bg-dark-300">
          {activeChat ? (
            <ChatWindow />
          ) : (
            <EmptyState />
          )}
        </div>
      )}
    </div>
  );
};

export default Chat;
