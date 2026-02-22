import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { verifyEmail, resendVerification, clearError } from '../redux/slices/authSlice';
import { Button } from '../components/common/Button';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { isLoading, verificationSuccess, error } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(verifyEmail(token));
    }
  }, [token, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleResend = async () => {
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    
    const result = await dispatch(resendVerification(email));
    if (resendVerification.fulfilled.match(result)) {
      setResendSuccess(true);
      toast.success('Verification email sent!');
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-300 p-4">
        <div className="bg-white dark:bg-dark-200 rounded-2xl shadow-soft p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Verify Your Email
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter your email address to resend the verification link.
          </p>
          
          {resendSuccess ? (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Verification email sent! Please check your inbox.
              </p>
              <Link to="/login" className="text-primary-600 hover:text-primary-700">
                Go to Login
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
              />
              <Button onClick={handleResend} className="w-full" isLoading={isLoading}>
                Resend Verification Email
              </Button>
              <p className="text-sm text-gray-500">
                <Link to="/login" className="text-primary-600 hover:text-primary-700">
                  Back to Login
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-300 p-4">
      <div className="bg-white dark:bg-dark-200 rounded-2xl shadow-soft p-8 max-w-md w-full text-center">
        {isLoading ? (
          <div className="py-8">
            <Loader2 className="w-16 h-16 text-primary-500 mx-auto mb-4 animate-spin" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Verifying your email...
            </h2>
          </div>
        ) : verificationSuccess ? (
          <div className="py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Email Verified!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Your email has been successfully verified. You can now log in to your account.
            </p>
            <Button onClick={() => navigate('/login')} className="w-full">
              Go to Login
            </Button>
          </div>
        ) : (
          <div className="py-8">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Verification Failed
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              The verification link is invalid or has expired.
            </p>
            <div className="space-y-3">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark-100 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
              />
              <Button onClick={handleResend} className="w-full" isLoading={isLoading}>
                Resend Verification Email
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
