import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginUser, clearError } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  // Get path to redirect back to
  const from = location.state?.from?.pathname || '/dashboard';

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      emailOrUsername: '',
      password: '',
      rememberMe: false
    }
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const onSubmit = (data) => {
    dispatch(loginUser(data))
      .unwrap()
      .then(() => {
        toast.success('Logged in successfully!');
      })
      .catch((err) => {
        // If unverified error payload, redirect to email verification page
        if (err.includes('verify your email')) {
          const email = err.split('verify your email')[0].trim() || data.emailOrUsername;
          // Redirect to verify-email page
          toast.error(err);
          navigate(`/verify-email?email=${encodeURIComponent(email)}`);
        } else {
          toast.error(err || 'Invalid credentials');
        }
      });
  };

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center mb-6">
        Sign In to Your Account
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email or Username */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Email or Username
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiMail className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="e.g. johndoe"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.emailOrUsername ? 'border-red-500 focus:border-red-500' : ''}`}
              {...register('emailOrUsername', { required: 'Email or Username is required' })}
            />
          </div>
          {errors.emailOrUsername && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <FiAlertCircle /> {errors.emailOrUsername.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs text-brand-600 dark:text-brand-400 hover:underline">
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiLock className="w-5 h-5" />
            </span>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.password ? 'border-red-500 focus:border-red-500' : ''}`}
              {...register('password', { required: 'Password is required' })}
            />
          </div>
          {errors.password && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <FiAlertCircle /> {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center">
          <input
            id="rememberMe"
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 dark:border-dark-850 text-brand-600 focus:ring-brand-500 focus:ring-2"
            {...register('rememberMe')}
          />
          <label htmlFor="rememberMe" className="ml-2 block text-sm text-slate-500 dark:text-slate-400">
            Remember me
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
        >
          {loading ? 'Logging in...' : 'Sign In'}
        </button>

        <p className="text-sm text-slate-500 dark:text-slate-400 text-center mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand-600 dark:text-brand-400 font-semibold hover:underline">
            Sign Up
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
export { Login };
