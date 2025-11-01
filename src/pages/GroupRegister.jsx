import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerGroup } from '../api';
import Header from '../components/Header';

const GroupRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    group_name: '',
    leader_name: '',
    leader_phone: '',
    province: '',
    district: '',
    sector: '',
    number_of_members: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Validate phone number
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.leader_phone)) {
      setError('Leader phone number must be exactly 10 digits');
      setLoading(false);
      return;
    }

    // Validate password strength
    const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
    if (!passwordRegex.test(formData.password)) {
      setError('Password must be at least 8 characters long, include a number and a special character');
      setLoading(false);
      return;
    }

    try {
      const { confirmPassword, ...submitData } = formData;
      const response = await registerGroup(submitData);
      setSuccess(`Group registered successfully! Your group code is: ${response.data.group_code}`);
      setTimeout(() => {
        navigate('/group-login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-50">
      <Header />
      <div className="pt-28 flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="card max-w-md mx-auto w-full">
          <div className="card-body">
            <h2 className="text-2xl font-bold mb-xl text-primary text-center">Register Your Cooperative Group</h2>
            <p className="text-center text-sm text-gray-600 mb-lg">
              Create a new cooperative group account
            </p>

            {error && (
              <div className="alert alert-error mb-lg">
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-lg">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-lg">
              <div className="form-group">
                <label className="form-label">Group Name *</label>
                <input
                  type="text"
                  id="group_name"
                  name="group_name"
                  value={formData.group_name}
                  onChange={handleChange}
                  required
                  className="form-input text-base sm:text-sm"
                  placeholder="Enter cooperative group name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Leader Name *</label>
                <input
                  type="text"
                  id="leader_name"
                  name="leader_name"
                  value={formData.leader_name}
                  onChange={handleChange}
                  required
                  className="form-input text-base sm:text-sm"
                  placeholder="Enter leader's full name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Leader Phone Number *</label>
                <input
                  type="tel"
                  id="leader_phone"
                  name="leader_phone"
                  value={formData.leader_phone}
                  onChange={handleChange}
                  required
                  className="form-input text-base sm:text-sm"
                  placeholder="0781234567"
                />
              </div>

              <div className="form-grid">
                <div className="form-col">
                  <label className="form-label">Province *</label>
                  <input
                    type="text"
                    id="province"
                    name="province"
                    value={formData.province}
                    onChange={handleChange}
                    required
                    className="form-input text-base sm:text-sm"
                    placeholder="Province"
                  />
                </div>

                <div className="form-col">
                  <label className="form-label">District *</label>
                  <input
                    type="text"
                    id="district"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                    className="form-input text-base sm:text-sm"
                    placeholder="District"
                  />
                </div>

                <div className="form-col">
                  <label className="form-label">Sector *</label>
                  <input
                    type="text"
                    id="sector"
                    name="sector"
                    value={formData.sector}
                    onChange={handleChange}
                    required
                    className="form-input text-base sm:text-sm"
                    placeholder="Sector"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Number of Members *</label>
                <input
                  type="number"
                  id="number_of_members"
                  name="number_of_members"
                  value={formData.number_of_members}
                  onChange={handleChange}
                  required
                  min="1"
                  className="form-input text-base sm:text-sm"
                  placeholder="Enter number of members"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="form-input pr-12 text-base sm:text-sm"
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-sm top-1/2 -translate-y-1/2 text-secondary hover:text-primary transition-colors"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="form-input pr-12 text-base sm:text-sm"
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-sm top-1/2 -translate-y-1/2 text-secondary hover:text-primary transition-colors"
                  >
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? 'Registering...' : 'Register Group'}
              </button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Already have a group account?</span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => navigate('/group-login')}
                  className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Sign in to your group
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupRegister;