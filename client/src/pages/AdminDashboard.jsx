import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Users, MessageSquare, Shield, Flag, BarChart3 } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import toast from 'react-hot-toast';
import axios from 'axios';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMessages: 0,
    totalGroups: 0,
    pendingReports: 0,
  });
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, reportsRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get('/api/reports'),
      ]);
      
      setUsers(usersRes.data.data.users);
      setReports(reportsRes.data.data.reports);
      
      // Calculate stats
      setStats({
        totalUsers: usersRes.data.data.pagination.total,
        totalMessages: 0, // Would need separate endpoint
        totalGroups: 0, // Would need separate endpoint
        pendingReports: reportsRes.data.data.reports.filter(r => r.status === 'pending').length,
      });
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuspendUser = async (userId) => {
    try {
      await axios.post(`/api/users/suspend/${userId}`, { action: 'temporary_ban' });
      toast.success('User suspended');
      fetchData();
    } catch (error) {
      toast.error('Failed to suspend user');
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      await axios.put(`/api/reports/${reportId}`, { status: 'resolved', action: 'none' });
      toast.success('Report resolved');
      fetchData();
    } catch (error) {
      toast.error('Failed to resolve report');
    }
  };

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-blue-500' },
    { label: 'Total Messages', value: stats.totalMessages, icon: MessageSquare, color: 'bg-green-500' },
    { label: 'Total Groups', value: stats.totalGroups, icon: BarChart3, color: 'bg-purple-500' },
    { label: 'Pending Reports', value: stats.pendingReports, icon: Flag, color: 'bg-red-500' },
  ];

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-gray-50 dark:bg-dark-300 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8 text-primary-500" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white dark:bg-dark-200 rounded-xl p-4">
              <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {['overview', 'users', 'reports'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-primary-500 text-white'
                  : 'bg-white dark:bg-dark-200 text-gray-600 dark:text-gray-400 hover:bg-gray-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-dark-200 rounded-xl overflow-hidden">
          {activeTab === 'users' && (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {users.map((u) => (
                <div key={u._id} className="flex items-center gap-3 p-4">
                  <Avatar src={u.avatar} name={u.name} size="md" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{u.name}</p>
                    <p className="text-sm text-gray-500">{u.email}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {u.role}
                  </span>
                  <button
                    onClick={() => handleSuspendUser(u._id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    Suspend
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {reports.map((report) => (
                <div key={report._id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                        {report.reason}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {report.status}
                      </span>
                    </div>
                    <button
                      onClick={() => handleResolveReport(report._id)}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      Resolve
                    </button>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{report.description}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="p-8 text-center text-gray-500">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Select a tab to view detailed information</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
