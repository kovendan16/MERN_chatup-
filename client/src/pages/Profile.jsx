import { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Camera, Edit2, Check, X, Trash2 } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { updateProfile, uploadAvatar, deleteAvatar } from '../redux/slices/userSlice';
import { updateUser } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    status: user?.status || '',
  });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleSave = async () => {
    try {
      await dispatch(updateProfile(formData)).unwrap();
      dispatch(updateUser(formData));
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error || 'Failed to update profile');
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const result = await dispatch(uploadAvatar(file)).unwrap();
      dispatch(updateUser({ avatar: result.data.avatar }));
      toast.success('Avatar updated');
    } catch (error) {
      toast.error(error || 'Failed to upload avatar');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    try {
      await dispatch(deleteAvatar()).unwrap();
      dispatch(updateUser({ avatar: '' }));
      toast.success('Avatar removed');
    } catch (error) {
      toast.error(error || 'Failed to delete avatar');
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-gray-50 dark:bg-dark-300 p-4">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Profile</h2>

        {/* Avatar Section */}
        <div className="bg-white dark:bg-dark-200 rounded-2xl p-6 mb-4 text-center">
          <div className="relative inline-block">
            <Avatar
              src={user?.avatar}
              name={user?.name}
              size="2xl"
              className="w-32 h-32 text-4xl"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute bottom-0 right-0 p-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 disabled:opacity-50"
            >
              <Camera className="w-5 h-5" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/*"
              className="hidden"
            />
          </div>
          
          {user?.avatar && (
            <button
              onClick={handleDeleteAvatar}
              className="mt-3 text-sm text-red-500 hover:text-red-600 flex items-center gap-1 mx-auto"
            >
              <Trash2 className="w-4 h-4" />
              Remove Photo
            </button>
          )}
        </div>

        {/* Info Section */}
        <div className="bg-white dark:bg-dark-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
            <button
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-100"
            >
              {isEditing ? <Check className="w-5 h-5 text-green-500" /> : <Edit2 className="w-5 h-5 text-gray-500" />}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Name
              </label>
              {isEditing ? (
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              ) : (
                <p className="text-gray-900 dark:text-white">{user?.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email
              </label>
              <p className="text-gray-900 dark:text-white">{user?.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              {isEditing ? (
                <Input
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  placeholder="What's on your mind?"
                />
              ) : (
                <p className="text-gray-900 dark:text-white">{user?.status || 'No status set'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Role
              </label>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400 capitalize">
                {user?.role}
              </span>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Member Since
              </label>
              <p className="text-gray-900 dark:text-white">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
