import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { signupUser, clearError } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';

const Signup = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'student'
    }
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = (data) => {
    dispatch(signupUser(data))
      .unwrap()
      .then((res) => {
        toast.success(res.message || 'OTP verification code sent!');
        navigate(`/verify-email?email=${encodeURIComponent(data.email)}`);
      })
      .catch((err) => {
        toast.error(err || 'Registration failed');
      });
  };

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center mb-6">
        Create Your Account
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Full Name
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiUser className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="e.g. John Doe"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.name ? 'border-red-500 focus:border-red-500' : ''}`}
              {...register('name', { required: 'Full name is required' })}
            />
          </div>
          {errors.name && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <FiAlertCircle /> {errors.name.message}
            </p>
          )}
        </div>

        {/* Username */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Username
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiUser className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="e.g. johndoe"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.username ? 'border-red-500 focus:border-red-500' : ''}`}
              {...register('username', { 
                required: 'Username is required',
                minLength: { value: 3, message: 'Username must be at least 3 characters' }
              })}
            />
          </div>
          {errors.username && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <FiAlertCircle /> {errors.username.message}
            </p>
          )}
        </div>

        {/* Email Address */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiMail className="w-5 h-5" />
            </span>
            <input
              type="email"
              placeholder="e.g. john@example.com"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.email ? 'border-red-500 focus:border-red-500' : ''}`}
              {...register('email', { 
                required: 'Email address is required',
                pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
              })}
            />
          </div>
          {errors.email && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <FiAlertCircle /> {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiLock className="w-5 h-5" />
            </span>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.password ? 'border-red-500 focus:border-red-500' : ''}`}
              {...register('password', { 
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' }
              })}
            />
          </div>
          {errors.password && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <FiAlertCircle /> {errors.password.message}
            </p>
          )}
        </div>

        {/* Account Role */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            I want to join as a
          </label>
          <select
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors"
            {...register('role')}
          >
            <option value="student">Student (Want to learn skills)</option>
            <option value="teacher">Teacher (Want to teach skills)</option>
          </select>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
        >
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>

        <p className="text-sm text-slate-500 dark:text-slate-400 text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 dark:text-brand-400 font-semibold hover:underline">
            Log In
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;
export { Signup };
