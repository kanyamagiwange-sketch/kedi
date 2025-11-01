import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGroupDetails, joinGroup, addGroupMember, removeGroupMember } from '../api';

const GroupDashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [isMember, setIsMember] = useState(false);
  const [isLeader, setIsLeader] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberPhone, setNewMemberPhone] = useState('');

  useEffect(() => {
    fetchGroupDetails();
  }, [id]);

  const fetchGroupDetails = async () => {
    try {
      const response = await getGroupDetails(id);
      setGroup(response.data.group);
      setMembers(response.data.members);
      setIsMember(response.data.isMember);
      setIsLeader(response.data.isLeader);
    } catch (err) {
      setError('Failed to load group details');
      console.error('Error fetching group details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    try {
      await joinGroup(id);
      fetchGroupDetails(); // Refresh data
      alert('Successfully joined the group!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join group');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await addGroupMember(id, { phone: newMemberPhone });
      setNewMemberPhone('');
      setShowAddMember(false);
      fetchGroupDetails(); // Refresh data
      alert('Member added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm('Are you sure you want to remove this member?')) return;

    try {
      await removeGroupMember(id, userId);
      fetchGroupDetails(); // Refresh data
      alert('Member removed successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error || 'Group not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Group Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{group.group_name}</h1>
            <p className="text-gray-600 mt-2">{group.description}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">📍 {group.province}, {group.district}, {group.sector}</div>
            <div className="text-sm text-gray-500">👑 Leader: {group.leader_firstname} {group.leader_lastname}</div>
            <div className="text-sm text-gray-500">👥 {group.total_members} members</div>
          </div>
        </div>

        {!isMember && (
          <button
            onClick={handleJoinGroup}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition duration-200"
          >
            Join This Group
          </button>
        )}
      </div>

      {/* Members Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Group Members</h2>
          {isLeader && (
            <button
              onClick={() => setShowAddMember(!showAddMember)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition duration-200"
            >
              {showAddMember ? 'Cancel' : 'Add Member'}
            </button>
          )}
        </div>

        {/* Add Member Form */}
        {showAddMember && isLeader && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <form onSubmit={handleAddMember} className="flex gap-4">
              <input
                type="text"
                value={newMemberPhone}
                onChange={(e) => setNewMemberPhone(e.target.value)}
                placeholder="Enter member's phone number"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition duration-200"
              >
                Add
              </button>
            </form>
          </div>
        )}

        {/* Members List */}
        {members.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No members yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Phone</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Role</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Joined</th>
                  {isLeader && <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-t border-gray-200">
                    <td className="px-4 py-3 text-sm">
                      {member.firstname} {member.lastname}
                    </td>
                    <td className="px-4 py-3 text-sm">{member.phone}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        member.role === 'leader'
                          ? 'bg-purple-100 text-purple-800'
                          : member.role === 'treasurer'
                          ? 'bg-green-100 text-green-800'
                          : member.role === 'secretary'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {member.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(member.joined_at).toLocaleDateString()}
                    </td>
                    {isLeader && member.role !== 'leader' && (
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => handleRemoveMember(member.user_id)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Remove
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupDashboard;