import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { verifyOTP, clearError } from '../redux/slices/authSlice';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';

  const { loading, isAuthenticated } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      email,
      otp: ''
    }
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    dispatch(verifyOTP(data))
      .unwrap()
      .then(() => {
        toast.success('Email verified successfully! Welcome.');
      })
      .catch((err) => {
        toast.error(err || 'Verification failed');
      });
  };

  const handleResendOTP = async () => {
    if (!email) {
      toast.error('Email is missing from request');
      return;
    }

    try {
      const res = await api.post('/auth/resend-otp', { email });
      toast.success(res.data.message || 'New OTP sent successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend code');
    }
  };

  return (
    <div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center mb-2">
        Verify Your Email
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-6">
        We sent a 6-digit OTP code to <br />
        <span className="font-semibold text-slate-700 dark:text-slate-200">{email}</span>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* OTP code */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Verification OTP Code
          </label>
          <input
            type="text"
            maxLength={6}
            placeholder="123456"
            className={`w-full text-center tracking-[15px] font-extrabold text-2xl py-3 rounded-xl border bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.otp ? 'border-red-500 focus:border-red-500' : ''}`}
            {...register('otp', { 
              required: 'Verification code is required',
              pattern: { value: /^[0-9]{6}$/, message: 'OTP must be exactly 6 digits' }
            })}
          />
          {errors.otp && (
            <p className="text-red-500 text-xs mt-2 flex items-center justify-center gap-1">
              <FiAlertCircle /> {errors.otp.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
        >
          {loading ? 'Verifying...' : 'Verify Code'}
        </button>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={handleResendOTP}
            className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-semibold"
          >
            Didn't receive code? Resend OTP
          </button>
        </div>
      </form>
    </div>
  );
};

export default VerifyEmail;
export { VerifyEmail };
