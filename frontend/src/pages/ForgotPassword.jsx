import { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiMail, FiAlertCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      email: ''
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', data);
      toast.success(res.data.message || 'Password reset link sent!');
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center mb-2">
        Forgot Password?
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-6">
        No worries! Enter your email below and we'll send you a password reset link.
      </p>

      {success ? (
        <div className="text-center space-y-4">
          <div className="p-4 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 rounded-xl text-sm border border-green-200/50">
            A password reset email has been dispatched. Please review your inbox and junk folders.
          </div>
          <Link to="/login" className="block text-sm text-brand-600 dark:text-brand-400 font-semibold hover:underline">
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email */}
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

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
          >
            {loading ? 'Sending link...' : 'Send Reset Link'}
          </button>

          <div className="text-center pt-2">
            <Link to="/login" className="text-xs text-slate-500 dark:text-slate-400 hover:underline">
              Back to Log In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
export { ForgotPassword };
