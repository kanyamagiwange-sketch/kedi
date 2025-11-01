import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ModernHome from './pages/ModernHome';
import About from './pages/about';
import Login from './pages/login';
import Signup from './pages/signup';
import KediUserDashboard from './pages/KediUserDashboard';
import KediAdminDashboard from './pages/KediAdminDashboard';
import UserProfile from './pages/UserProfile';
import AdminLogin from './pages/AdminLogin';
import NewsDetail from './pages/NewsDetail';
import UserManagement from './pages/UserManagement';
import Groups from './pages/Groups';
import GroupCreate from './pages/GroupCreate';
import GroupDetail from './pages/GroupDetail';
import GroupRegister from './pages/GroupRegister';
import GroupLogin from './pages/GroupLogin';
import GroupDashboard from './pages/GroupDashboard';
import Marketplace from './pages/Marketplace';
import SellProduct from './pages/SellProduct';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');
  const groupToken = localStorage.getItem('groupToken');

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<ModernHome />} />
          <Route path="/home" element={<ModernHome />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/user-management" element={<UserManagement />} />
          <Route path="/news/:id" element={<NewsDetail />} />

          {/* Group routes (public) */}
          <Route path="/group-register" element={<GroupRegister />} />
          <Route path="/group-login" element={<GroupLogin />} />

          {/* Protected routes */}
          {token && role === 'user' && (
            <>
              <Route path="/user-dashboard" element={<KediUserDashboard />} />
              <Route path="/kedi-user-dashboard" element={<KediUserDashboard />} />
              <Route path="/user-profile" element={<UserProfile />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/groups/create" element={<GroupCreate />} />
              <Route path="/groups/:id" element={<GroupDetail />} />
            </>
          )}
          {token && role === 'admin' && (
            <>
              <Route path="/admin-dashboard" element={<KediAdminDashboard />} />
              <Route path="/kedi-admin-dashboard" element={<KediAdminDashboard />} />
            </>
          )}

          {/* Group protected routes */}
          {groupToken && (
            <>
              <Route path="/group-dashboard" element={<GroupDashboard />} />
            </>
          )}

          {/* Marketplace routes (public browsing, auth required for selling/buying) */}
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/marketplace/sell" element={<SellProduct />} />

          {/* Default redirects for authenticated users */}
          {token && role === 'user' && (
            <Route path="/dashboard" element={<Navigate to="/kedi-user-dashboard" replace />} />
          )}
          {token && role === 'admin' && (
            <Route path="/dashboard" element={<Navigate to="/kedi-admin-dashboard" replace />} />
          )}

          {/* catch all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
