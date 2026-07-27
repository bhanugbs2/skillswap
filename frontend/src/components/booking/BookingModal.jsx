import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { bookSession } from '../../redux/slices/bookingSlice';
import toast from 'react-hot-toast';
import { FiX, FiCalendar, FiClock, FiAlertCircle } from 'react-icons/fi';
import { useState } from 'react';

const BookingModal = ({ skill, onClose }) => {
  const dispatch = useDispatch();
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      skillId: skill._id,
      date: '',
      timeSlot: {
        start: '10:00',
        end: '11:00'
      }
    }
  });

  const onSubmit = (data) => {
    setSubmitting(true);
    dispatch(bookSession(data))
      .unwrap()
      .then(() => {
        toast.success('Session booking request submitted!');
        onClose();
      })
      .catch((err) => {
        toast.error(err || 'Failed to submit booking request');
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  // Get tomorrow's date formatted as YYYY-MM-DD for min date limit
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-dark-900 shadow-2xl p-8 border border-slate-100 dark:border-dark-850">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <FiX className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Book a Session</h3>
        <p className="text-xs text-slate-400 mb-6">
          Schedule a lesson for: <br />
          <span className="font-semibold text-slate-700 dark:text-slate-200">{skill.title}</span>
        </p>

        {/* Availability details */}
        <div className="p-4 bg-brand-50 dark:bg-brand-950/20 border border-brand-100/50 dark:border-brand-900/30 rounded-2xl text-xs text-brand-700 dark:text-brand-300 leading-relaxed mb-6">
          <p className="font-semibold mb-1">Teacher's Availability Schedule:</p>
          <p>{skill.creator?.availability || skill.availability}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Select Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              Select Date
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <FiCalendar />
              </span>
              <input
                type="date"
                min={getMinDate()}
                className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.date ? 'border-red-500' : ''}`}
                {...register('date', { required: 'Please choose a date' })}
              />
            </div>
            {errors.date && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <FiAlertCircle /> {errors.date.message}
              </p>
            )}
          </div>

          {/* Time slot start/end */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Start Time */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Start Time
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <FiClock />
                </span>
                <input
                  type="text"
                  placeholder="09:00"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.timeSlot?.start ? 'border-red-500' : ''}`}
                  {...register('timeSlot.start', { 
                    required: 'Required',
                    pattern: { value: /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, message: 'HH:MM format' }
                  })}
                />
              </div>
              {errors.timeSlot?.start && (
                <p className="text-red-500 text-[10px] mt-1 flex items-center gap-0.5">
                  <FiAlertCircle /> {errors.timeSlot.start.message}
                </p>
              )}
            </div>

            {/* End Time */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                End Time
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <FiClock />
                </span>
                <input
                  type="text"
                  placeholder="10:00"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.timeSlot?.end ? 'border-red-500' : ''}`}
                  {...register('timeSlot.end', { 
                    required: 'Required',
                    pattern: { value: /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, message: 'HH:MM format' }
                  })}
                />
              </div>
              {errors.timeSlot?.end && (
                <p className="text-red-500 text-[10px] mt-1 flex items-center gap-0.5">
                  <FiAlertCircle /> {errors.timeSlot.end.message}
                </p>
              )}
            </div>

          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2 mt-6"
          >
            {submitting ? 'Submitting request...' : 'Confirm Booking'}
          </button>

        </form>

      </div>
    </div>
  );
};

export default BookingModal;
export { BookingModal };
