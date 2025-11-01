import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getGroups, joinGroup } from '../api';

const GroupList = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const response = await getGroups();
      setGroups(response.data.groups);
    } catch (err) {
      setError('Failed to load groups');
      console.error('Error fetching groups:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      await joinGroup(groupId);
      // Refresh groups to update member counts
      fetchGroups();
      alert('Successfully joined the group!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join group');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Groups / Cooperatives</h1>
        <Link
          to="/groups/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition duration-200"
        >
          Create New Group
        </Link>
      </div>

      {groups.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No groups available yet</div>
          <Link
            to="/groups/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition duration-200"
          >
            Create the first group
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <div key={group.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-800">{group.group_name}</h3>
                <span className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded-full">
                  {group.total_members} members
                </span>
              </div>

              <p className="text-gray-600 mb-4 line-clamp-3">{group.description || 'No description available'}</p>

              <div className="text-sm text-gray-500 mb-4">
                <div>📍 {group.province}, {group.district}, {group.sector}</div>
                <div>👑 Leader: {group.leader_firstname} {group.leader_lastname}</div>
              </div>

              <div className="flex gap-2">
                <Link
                  to={`/groups/${group.id}`}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-center font-medium transition duration-200"
                >
                  View Details
                </Link>
                <button
                  onClick={() => handleJoinGroup(group.id)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition duration-200"
                >
                  Join Group
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GroupList;