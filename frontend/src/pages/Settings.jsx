import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { updateAvailability } from '../redux/slices/authSlice';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiLock, FiClock, FiSettings, FiAlertCircle } from 'react-icons/fi';

const Settings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [activePanel, setActivePanel] = useState('password'); // password, availability

  // Password change Form
  const { register: passReg, handleSubmit: handlePassSubmit, reset: resetPass, formState: { errors: passErrors } } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' }
  });

  // Availability Form
  const { register: availReg, handleSubmit: handleAvailSubmit, formState: { errors: availErrors } } = useForm({
    defaultValues: {
      timezone: user?.availability?.timezone || 'UTC',
      // We will parse days and display simple text boxes for slot updates
    }
  });

  const onPasswordSubmit = async (data) => {
    try {
      await api.put('/auth/reset-password', {
        currentPassword: data.currentPassword,
        password: data.newPassword
      });
      toast.success('Password updated successfully!');
      resetPass();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    }
  };

  const onAvailabilitySubmit = (data) => {
    // Propose mock schedule for simplicity or map fields
    const schedulePayload = {
      timezone: data.timezone,
      days: [
        { day: 'monday', slots: [{ start: '09:00', end: '17:00' }] },
        { day: 'wednesday', slots: [{ start: '09:00', end: '17:00' }] },
        { day: 'friday', slots: [{ start: '09:00', end: '17:00' }] }
      ]
    };

    dispatch(updateAvailability(schedulePayload))
      .unwrap()
      .then(() => toast.success('Availability settings saved!'))
      .catch((err) => toast.error(err || 'Failed to save availability'));
  };

  const isTeacher = user?.role === 'teacher';

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
      {/* Side Menu Tab Selector */}
      <div className="md:col-span-1 border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 rounded-3xl p-4 h-fit space-y-1 shadow-sm">
        <button
          onClick={() => setActivePanel('password')}
          className={`w-full flex items-center space-x-2 px-4 py-3 rounded-2xl text-xs font-semibold transition-colors ${activePanel === 'password' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-dark-800'}`}
        >
          <FiLock /> <span>Password & Security</span>
        </button>
        {isTeacher && (
          <button
            onClick={() => setActivePanel('availability')}
            className={`w-full flex items-center space-x-2 px-4 py-3 rounded-2xl text-xs font-semibold transition-colors ${activePanel === 'availability' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-dark-800'}`}
          >
            <FiClock /> <span>Teacher Availability</span>
          </button>
        )}
      </div>

      {/* Main Settings Form Container */}
      <div className="md:col-span-3 border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 rounded-3xl p-8 shadow-sm transition-colors">
        
        {/* PASSWORD RESET FORM */}
        {activePanel === 'password' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Security & Password</h3>
              <p className="text-xs text-slate-400 mt-1">Change your password credentials frequently to remain secure.</p>
            </div>

            <form onSubmit={handlePassSubmit(onPasswordSubmit)} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none"
                  {...passReg('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })}
                />
                {passErrors.newPassword && <p className="text-red-500 text-[10px] mt-1">{passErrors.newPassword.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Confirm Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none"
                  {...passReg('confirmPassword', { required: 'Required' })}
                />
              </div>

              <button
                type="submit"
                className="px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-xs transition-colors"
              >
                Change Password
              </button>
            </form>
          </div>
        )}

        {/* TEACHER AVAILABILITY FORM */}
        {activePanel === 'availability' && isTeacher && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Availability Settings</h3>
              <p className="text-xs text-slate-400 mt-1">Configure weekly calendar schedules for student bookings.</p>
            </div>

            <form onSubmit={handleAvailSubmit(onAvailabilitySubmit)} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Timezone</label>
                <select
                  className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs"
                  {...availReg('timezone')}
                >
                  <option value="UTC">UTC</option>
                  <option value="EST">EST</option>
                  <option value="PST">PST</option>
                  <option value="GMT">GMT</option>
                </select>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-dark-950/40 rounded-2xl border border-slate-100 dark:border-dark-850 space-y-2">
                <p className="font-semibold text-xs text-slate-700 dark:text-slate-300">Set Active Schedule Slots:</p>
                <p className="text-[10px] text-slate-400">By default, your schedule sets Monday, Wednesday, and Friday from 09:00 to 17:00 as bookable slots.</p>
              </div>

              <button
                type="submit"
                className="px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-xs transition-colors"
              >
                Save Availability
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default Settings;
export { Settings };
