import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGroupProfile } from '../api';

const GroupDashboard = () => {
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchGroupProfile = async () => {
      try {
        const response = await getGroupProfile();
        setGroup(response.data.group);
      } catch (err) {
        setError('Failed to load group profile');
        // If token is invalid, redirect to login
        if (err.response?.status === 401) {
          localStorage.removeItem('groupToken');
          localStorage.removeItem('groupInfo');
          navigate('/group-login');
        }
      } finally {
        setLoading(false);
      }
    };

    // Check if group is logged in
    const groupToken = localStorage.getItem('groupToken');
    if (!groupToken) {
      navigate('/group-login');
      return;
    }

    fetchGroupProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('groupToken');
    localStorage.removeItem('groupInfo');
    navigate('/group-login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading group dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/group-login')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">KEDI Money Network</h1>
              <span className="ml-4 text-sm text-gray-500">Group Dashboard</span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Group Info Card */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Group Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <div>
                <dt className="text-sm font-medium text-gray-500">Group Name</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.group_name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Group Code</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.group_code}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    group.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {group.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Leader Name</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.leader_name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Leader Phone</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.leader_phone}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Number of Members</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.number_of_members}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Province</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.province}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">District</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.district}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Sector</dt>
                <dd className="mt-1 text-sm text-gray-900">{group.sector}</dd>
              </div>
            </div>
          </div>
        </div>

        {/* Balance Card */}
        <div className="mt-6 bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Group Balance</h3>
            <div className="text-3xl font-bold text-green-600">
              RWF {group.balance?.toLocaleString() || '0'}
            </div>
            <p className="text-sm text-gray-500 mt-2">Current group balance</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                View Members
              </button>
              <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                Add Transaction
              </button>
              <button className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
                View Reports
              </button>
            </div>
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="mt-6 bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
            <p className="text-gray-500">No recent activity to display.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GroupDashboard;