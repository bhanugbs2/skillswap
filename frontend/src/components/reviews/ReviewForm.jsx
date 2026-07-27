import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiStar, FiX, FiAlertCircle } from 'react-icons/fi';

const ReviewForm = ({ booking, onClose, onSuccess }) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      reviewText: ''
    }
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const payload = {
        bookingId: booking._id,
        rating,
        reviewText: data.reviewText,
        // If current user is student, we are rating the teacher (type: teacher_rating)
        // If current user is teacher, we are rating the student (type: student_rating)
        type: booking.student === booking.currentUserId || booking.student?._id === booking.currentUserId 
          ? 'teacher_rating' 
          : 'student_rating'
      };

      await api.post('/reviews', payload);
      toast.success('Review submitted successfully! Thank you.');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-dark-900 shadow-2xl p-8 border border-slate-100 dark:border-dark-850">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 transition-colors"
        >
          <FiX className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Leave a Review</h3>
        <p className="text-xs text-slate-400 mb-6">
          Rate your session for: <br />
          <span className="font-semibold text-slate-700 dark:text-slate-200">{booking.skill?.title}</span>
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* Star selector */}
          <div className="flex flex-col items-center space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Overall Rating</span>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 focus:outline-none"
                >
                  <FiStar
                    className={`w-8 h-8 transition-colors ${star <= (hoverRating || rating) ? 'text-yellow-450 fill-yellow-450' : 'text-slate-350'}`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Review Text */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Review Comment</label>
            <textarea
              rows={4}
              placeholder="Share details of your experience in this session..."
              className={`w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.reviewText ? 'border-red-500' : ''}`}
              {...register('reviewText', { 
                required: 'Review comments cannot be empty',
                minLength: { value: 5, message: 'Review must be at least 5 characters' }
              })}
            />
            {errors.reviewText && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <FiAlertCircle /> {errors.reviewText.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
          >
            {submitting ? 'Submitting review...' : 'Submit Review'}
          </button>

        </form>

      </div>
    </div>
  );
};

export default ReviewForm;
export { ReviewForm };
