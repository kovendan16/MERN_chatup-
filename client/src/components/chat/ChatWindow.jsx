import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Send,
  Paperclip,
  Smile,
  Phone,
  Video,
  MoreVertical,
  ArrowLeft,
  Check,
  CheckCheck,
  Edit2,
  Trash2,
  X,
  Reply,
} from 'lucide-react';
import { format } from 'date-fns';
import EmojiPicker from 'emoji-picker-react';
import { Avatar } from '../common/Avatar';
import { Button } from '../components/common/Button';
import {
  sendMessage,
  editMessage,
  deleteMessage,
  markMessagesAsRead,
  setReplyTo,
  addReaction,
} from '../../redux/slices/chatSlice';
import { setActiveChat } from '../../redux/slices/chatSlice';
import { searchUsers } from '../../redux/slices/userSlice';
import { useSocket } from '../../hooks/useSocket';
import toast from 'react-hot-toast';

const ChatWindow = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const { user } = useSelector((state) => state.auth);
  const { activeChat, messages, typingUsers, replyTo } = useSelector((state) => state.chat);
  const { users } = useSelector((state) => state.user);
  const { isMobile } = useSelector((state) => state.ui);
  const { onlineUsers } = useSelector((state) => state.chat);
  
  const { sendMessage: sendSocketMessage, startTyping, stopTyping } = useSocket();
  
  const [messageText, setMessageText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showMessageMenu, setShowMessageMenu] = useState(null);

  const chatMessages = messages[activeChat] || [];
  const chatUser = users.find(u => u._id === activeChat);
  const isTyping = typingUsers[activeChat];

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // Mark messages as read
  useEffect(() => {
    if (activeChat) {
      dispatch(markMessagesAsRead(activeChat));
    }
  }, [activeChat, dispatch]);

  const handleSend = async () => {
    if (!messageText.trim() && !selectedFile) return;

    if (editingMessage) {
      dispatch(editMessage({ messageId: editingMessage._id, content: messageText }));
      setEditingMessage(null);
    } else {
      const formData = new FormData();
      if (messageText.trim()) formData.append('content', messageText);
      if (selectedFile) formData.append('file', selectedFile);
      formData.append('recipient', activeChat);
      if (replyTo) formData.append('replyTo', replyTo._id);

      dispatch(sendMessage({
        recipient: activeChat,
        content: messageText,
        file: selectedFile,
        replyTo: replyTo?._id,
      }));

      // Also send via socket for real-time
      sendSocketMessage({
        recipient: activeChat,
        content: messageText,
        messageType: selectedFile ? 'file' : 'text',
        replyTo: replyTo?._id,
      });
    }

    setMessageText('');
    setSelectedFile(null);
    dispatch(setReplyTo(null));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTyping = () => {
    startTyping(activeChat);
    setTimeout(() => stopTyping(activeChat), 3000);
  };

  const handleEmojiClick = (emojiData) => {
    setMessageText(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be less than 50MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleEdit = (message) => {
    setEditingMessage(message);
    setMessageText(message.content);
    setShowMessageMenu(null);
  };

  const handleDelete = (messageId) => {
    dispatch(deleteMessage(messageId));
    setShowMessageMenu(null);
  };

  const handleReply = (message) => {
    dispatch(setReplyTo(message));
    setShowMessageMenu(null);
  };

  const handleReaction = (messageId, emoji) => {
    dispatch(addReaction({ messageId, emoji }));
  };

  const cancelEdit = () => {
    setEditingMessage(null);
    setMessageText('');
  };

  const goBack = () => {
    dispatch(setActiveChat(null));
    navigate('/');
  };

  const formatTime = (date) => {
    return format(new Date(date), 'h:mm a');
  };

  if (!chatUser) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-500">User not found</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500">
            <p className="text-lg font-medium mb-2">No messages yet</p>
            <p className="text-sm">Send a message to start the conversation</p>
          </div>
        ) : (
          chatMessages.map((message, index) => {
            const isOwn = message.sender._id === user._id;
            const showAvatar = !isOwn && (index === 0 || chatMessages[index - 1].sender._id !== message.sender._id);
            
            return (
              <div
                key={message._id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-end gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : ''}`}>
                  {!isOwn && showAvatar ? (
                    <Avatar src={message.sender.avatar} name={message.sender.name} size="sm" />
                  ) : !isOwn && <div className="w-8" />}
                  
                  <div
                    className={`
                      relative group
                      ${isOwn
                        ? 'bg-primary-500 text-white rounded-2xl rounded-br-md'
                        : 'bg-white dark:bg-dark-200 text-gray-900 dark:text-white rounded-2xl rounded-bl-md'
                      }
                      px-4 py-2 shadow-sm
                    `}
                  >
                    {/* Reply reference */}
                    {message.replyTo && (
                      <div className={`text-xs mb-1 pb-1 border-b ${isOwn ? 'border-primary-400 text-primary-100' : 'border-gray-200 dark:border-gray-600 text-gray-500'}`}>
                        Replying to {message.replyTo.sender.name}: {message.replyTo.content.slice(0, 50)}...
                      </div>
                    )}
                    
                    {/* Message content */}
                    {message.fileUrl && (
                      <div className="mb-2">
                        {message.messageType === 'image' ? (
                          <img src={message.fileUrl} alt="Shared" className="max-w-full rounded-lg" />
                        ) : (
                          <a href={message.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 underline">
                            <Paperclip className="w-4 h-4" />
                            {message.fileName || 'File'}
                          </a>
                        )}
                      </div>
                    )}
                    
                    <p className={message.isDeleted ? 'italic opacity-70' : ''}>
                      {message.content}
                    </p>
                    
                    {/* Message meta */}
                    <div className={`flex items-center gap-1 mt-1 text-xs ${isOwn ? 'text-primary-100' : 'text-gray-400'}`}>
                      <span>{formatTime(message.createdAt)}</span>
                      {message.isEdited && <span>(edited)</span>}
                      {isOwn && (
                        message.readBy?.length > 0 ? (
                          <CheckCheck className="w-4 h-4" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )
                      )}
                    </div>

                    {/* Message menu */}
                    {!message.isDeleted && (
                      <button
                        onClick={() => setShowMessageMenu(showMessageMenu === message._id ? null : message._id)}
                        className="absolute -top-2 -right-2 p-1 bg-white dark:bg-dark-200 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-3 h-3" />
                      </button>
                    )}

                    {/* Message actions */}
                    {showMessageMenu === message._id && (
                      <div className="absolute top-6 right-0 bg-white dark:bg-dark-200 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10 min-w-[120px]">
                        <button
                          onClick={() => handleReply(message)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-dark-100 flex items-center gap-2"
                        >
                          <Reply className="w-4 h-4" /> Reply
                        </button>
                        {isOwn && (
                          <>
                            <button
                              onClick={() => handleEdit(message)}
                              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-dark-100 flex items-center gap-2"
                            >
                              <Edit2 className="w-4 h-4" /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(message._id)}
                              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-dark-100 text-red-500 flex items-center gap-2"
                            >
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </>
                        )}
                      </div>
                    )}

                    {/* Reactions */}
                    {message.reactions?.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {message.reactions.map((reaction, idx) => (
                          <span key={idx} className="text-sm bg-white/20 dark:bg-black/20 rounded-full px-1">
                            {reaction.emoji}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        
        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 bg-white dark:bg-dark-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Reply bar */}
      {replyTo && (
        <div className="px-4 py-2 bg-gray-100 dark:bg-dark-100 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Reply className="w-4 h-4" />
            <span>Replying to {replyTo.sender.name}</span>
            <span className="truncate max-w-[200px]">: {replyTo.content}</span>
          </div>
          <button onClick={() => dispatch(setReplyTo(null))}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Edit bar */}
      {editingMessage && (
        <div className="px-4 py-2 bg-gray-100 dark:bg-dark-100 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Edit2 className="w-4 h-4" />
            <span>Editing message</span>
          </div>
          <button onClick={cancelEdit}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input area */}
      <div className="p-4 bg-white dark:bg-dark-200 border-t border-gray-200 dark:border-gray-700">
        {selectedFile && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 bg-gray-100 dark:bg-dark-100 rounded-lg">
            <Paperclip className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400 truncate flex-1">
              {selectedFile.name}
            </span>
            <button onClick={() => setSelectedFile(null)}>
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        )}
        
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-dark-100"
          >
            <Paperclip className="w-5 h-5 text-gray-500" />
          </button>
          
          <div className="relative flex-1">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleTyping}
              placeholder="Type a message..."
              className="w-full px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-dark-200"
            >
              <Smile className="w-5 h-5 text-gray-500" />
            </button>
            
            {showEmojiPicker && (
              <div className="absolute bottom-full right-0 mb-2 z-50">
                <EmojiPicker onEmojiClick={handleEmojiClick} />
              </div>
            )}
          </div>
          
          <button
            onClick={handleSend}
            disabled={!messageText.trim() && !selectedFile}
            className="p-3 rounded-full bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
