import React, { useState } from 'react';
import { loginGroup } from '../api';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const GroupLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    group_code: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

    try {
      const response = await loginGroup(formData);
      const { token, group } = response.data;

      // Store group token and info separately from user token
      localStorage.setItem('groupToken', token);
      localStorage.setItem('groupInfo', JSON.stringify(group));

      navigate('/group-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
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
            <h2 className="text-2xl font-bold mb-xl text-primary text-center">Group Login</h2>
            <p className="text-center text-sm text-gray-600 mb-lg">
              Sign in to your cooperative group account
            </p>

            <form onSubmit={handleSubmit} className="space-y-lg">
              <div className="form-group">
                <label className="form-label">Group Code *</label>
                <input
                  type="text"
                  id="group_code"
                  name="group_code"
                  value={formData.group_code}
                  onChange={handleChange}
                  required
                  className="form-input text-base sm:text-sm"
                  placeholder="Enter your group code (e.g., KEDI-G-001)"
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
                    placeholder="Enter your password"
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

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>

              {error && (
                <div className="alert alert-error">
                  <span>{error}</span>
                </div>
              )}
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Don't have a group account?</span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => navigate('/group-register')}
                  className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Register your cooperative group
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupLogin;