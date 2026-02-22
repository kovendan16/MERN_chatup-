import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Search, Users, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fetchGroups, setActiveGroup } from '../redux/slices/groupSlice';
import { useSocket } from '../hooks/useSocket';
import { Avatar } from '../components/common/Avatar';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import toast from 'react-hot-toast';
import axios from 'axios';

const Groups = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { groupId } = useParams();
  const { groups, activeGroup } = useSelector((state) => state.group);
  const { isMobile } = useSelector((state) => state.ui);
  const { joinGroup, leaveGroup } = useSocket();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newGroup, setNewGroup] = useState({ name: '', description: '' });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    dispatch(fetchGroups());
  }, [dispatch]);

  useEffect(() => {
    if (groupId) {
      const group = groups.find(g => g._id === groupId);
      if (group) {
        dispatch(setActiveGroup(group));
        joinGroup(groupId);
        return () => leaveGroup(groupId);
      }
    }
  }, [groupId, groups, dispatch, joinGroup, leaveGroup]);

  const handleCreateGroup = async () => {
    if (!newGroup.name.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    setIsCreating(true);
    try {
      const response = await axios.post('/api/groups', newGroup);
      toast.success('Group created successfully!');
      setShowCreateModal(false);
      setNewGroup({ name: '', description: '' });
      dispatch(fetchGroups());
      navigate(`/groups/${response.data.data.group._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create group');
    } finally {
      setIsCreating(false);
    }
  };

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const showGroupList = !isMobile || !activeGroup;
  const showGroupChat = !isMobile || activeGroup;

  return (
    <div className="h-full flex">
      {/* Group List */}
      {showGroupList && (
        <div className={`${isMobile && !activeGroup ? 'w-full' : 'w-80'} flex-shrink-0 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-200`}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Groups</h2>
              <button
                onClick={() => setShowCreateModal(true)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
              >
                <Plus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search groups..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="overflow-y-auto h-[calc(100%-120px)]">
            {filteredGroups.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <Users className="w-12 h-12 mb-3 opacity-50" />
                <p>No groups yet</p>
                <p className="text-sm">Create a group to get started</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredGroups.map((group) => (
                  <button
                    key={group._id}
                    onClick={() => navigate(`/groups/${group._id}`)}
                    className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors"
                  >
                    <Avatar
                      src={group.avatar}
                      name={group.name}
                      size="md"
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {group.name}
                        </p>
                        {group.lastMessage && (
                          <span className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(group.lastMessageAt), { addSuffix: true })}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                          {group.lastMessage?.content || `${group.members?.length || 0} members`}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Group Chat */}
      {showGroupChat && (
        <div className="flex-1 bg-gray-50 dark:bg-dark-300">
          {activeGroup ? (
            <div className="h-full flex flex-col">
              {/* Group Header */}
              <div className="h-16 bg-white dark:bg-dark-200 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  {isMobile && (
                    <button onClick={() => navigate('/groups')} className="p-2 -ml-2">
                      <ChevronRight className="w-5 h-5 rotate-180" />
                    </button>
                  )}
                  <Avatar src={activeGroup.avatar} name={activeGroup.name} size="md" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{activeGroup.name}</h3>
                    <p className="text-sm text-gray-500">{activeGroup.members?.length || 0} members</p>
                  </div>
                </div>
              </div>
              
              {/* Placeholder for group chat content */}
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <p>Group chat coming soon...</p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <Users className="w-16 h-16 mb-4 opacity-50" />
              <p className="text-lg font-medium">Select a group</p>
              <p className="text-sm">Choose a group to start chatting</p>
            </div>
          )}
        </div>
      )}

      {/* Create Group Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Group"
        size="md"
      >
        <div className="p-6 space-y-4">
          <Input
            label="Group Name"
            placeholder="Enter group name"
            value={newGroup.name}
            onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description (optional)
            </label>
            <textarea
              placeholder="Enter group description"
              value={newGroup.description}
              onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 resize-none"
              rows={3}
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleCreateGroup}
              isLoading={isCreating}
            >
              Create Group
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Groups;
