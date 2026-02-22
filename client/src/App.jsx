import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { initializeSettings, setIsMobile } from './redux/slices/uiSlice';
import { getMe } from './redux/slices/authSlice';
import { SocketProvider } from './hooks/useSocket';

// Layouts
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Chat from './pages/Chat';
import Groups from './pages/Groups';
import Calls from './pages/Calls';
import Contacts from './pages/Contacts';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import RandomChat from './pages/RandomChat';
import PrivateRoom from './pages/PrivateRoom';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

// Components
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import CallModal from './components/call/CallModal';
import IncomingCallModal from './components/call/IncomingCallModal';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Initialize UI settings
    dispatch(initializeSettings());

    // Check if user is authenticated
    if (isAuthenticated) {
      dispatch(getMe());
    }

    // Handle responsive
    const handleResize = () => {
      dispatch(setIsMobile(window.innerWidth < 768));
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, [dispatch, isAuthenticated]);

  return (
    <SocketProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-300 transition-colors duration-200">
        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
            <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          {/* Protected Routes */}
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/" element={<Chat />} />
            <Route path="/chat/:userId" element={<Chat />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/groups/:groupId" element={<Groups />} />
            <Route path="/calls" element={<Calls />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/random-chat" element={<RandomChat />} />
            <Route path="/room/:roomId" element={<PrivateRoom />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<AdminRoute><MainLayout /></AdminRoute>}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>

        {/* Call Modals */}
        <CallModal />
        <IncomingCallModal />
      </div>
    </SocketProvider>
  );
}

export default App;
