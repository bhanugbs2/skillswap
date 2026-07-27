import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiLock, FiAlertCircle } from 'react-icons/fi';

const ResetPassword = () => {
  const navigate = useNavigate();
  const { resetToken } = useParams();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  });

  const newPassword = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.put(`/auth/reset-password/${resetToken}`, {
        password: data.password
      });
      toast.success(res.data.message || 'Password reset successful!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Token is invalid or has expired');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center mb-2">
        Reset Your Password
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-6">
        Specify a new secure password for your account below.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            New Password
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
                required: 'New password is required',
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

        {/* Confirm Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Confirm Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <FiLock className="w-5 h-5" />
            </span>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.confirmPassword ? 'border-red-500 focus:border-red-500' : ''}`}
              {...register('confirmPassword', { 
                required: 'Please confirm password',
                validate: (val) => val === newPassword || 'Passwords do not match'
              })}
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
              <FiAlertCircle /> {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
        >
          {loading ? 'Resetting password...' : 'Reset Password'}
        </button>

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs text-slate-500 dark:text-slate-400 hover:underline">
            Back to Log In
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ResetPassword;
export { ResetPassword };
