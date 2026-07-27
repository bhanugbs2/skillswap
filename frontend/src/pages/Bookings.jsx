import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchBookings, acceptBooking, rejectBooking, cancelBooking, 
  rescheduleBooking, acceptRescheduleBooking, rejectRescheduleBooking 
} from '../redux/slices/bookingSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ReviewForm from '../components/reviews/ReviewForm';
import { FiCalendar, FiClock, FiCheck, FiX, FiVideo, FiRefreshCw, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Bookings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { bookings, loading } = useSelector((state) => state.booking);

  const [activeTab, setActiveTab] = useState('all'); // all, pending, upcoming, completed, cancelled, rescheduled
  const [rescheduleData, setRescheduleData] = useState(null); // bookingId of booking we are rescheduling
  const [reviewBooking, setReviewBooking] = useState(null); // booking selected for review

  // Form states for inline reschedule
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleStart, setRescheduleStart] = useState('10:00');
  const [rescheduleEnd, setRescheduleEnd] = useState('11:00');
  const [rescheduleReason, setRescheduleReason] = useState('');

  useEffect(() => {
    dispatch(fetchBookings(activeTab === 'all' ? '' : activeTab));
  }, [activeTab, dispatch]);

  const handleAction = (promise, successMsg) => {
    promise
      .unwrap()
      .then(() => {
        toast.success(successMsg);
        dispatch(fetchBookings(activeTab === 'all' ? '' : activeTab));
      })
      .catch((err) => toast.error(err || 'Operation failed'));
  };

  const submitReschedule = (bookingId) => {
    if (!rescheduleDate || !rescheduleReason) {
      toast.error('Date and reason are required for rescheduling');
      return;
    }

    const payload = {
      id: bookingId,
      rescheduleData: {
        date: rescheduleDate,
        timeSlot: { start: rescheduleStart, end: rescheduleEnd },
        reason: rescheduleReason
      }
    };

    dispatch(rescheduleBooking(payload))
      .unwrap()
      .then(() => {
        toast.success('Rescheduling proposal submitted!');
        setRescheduleData(null);
        dispatch(fetchBookings(activeTab === 'all' ? '' : activeTab));
      })
      .catch((err) => toast.error(err || 'Failed to reschedule'));
  };

  const isTeacher = user?.role === 'teacher';

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Session Bookings</h2>
        <p className="text-sm text-slate-400 mt-1">Manage scheduled classes and lesson invitations.</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-slate-100 dark:border-dark-800 overflow-x-auto pb-1 shrink-0">
        {[
          { id: 'all', label: 'All Requests' },
          { id: 'pending', label: 'Pending' },
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'completed', label: 'Completed' },
          { id: 'cancelled', label: 'Cancelled' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors -mb-[2px] ${activeTab === tab.id ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400 hover:text-slate-650'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="space-y-6">
          {bookings.length > 0 ? (
            bookings.map((booking) => {
              const partner = isTeacher ? booking.student : booking.teacher;
              const isProposedByMe = booking.rescheduleDetails?.proposedBy === user?._id;
              const isRescheduled = booking.status === 'rescheduled';

              return (
                <div 
                  key={booking._id}
                  className="p-6 rounded-3xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm space-y-6"
                >
                  {/* Card Header: Partner info & status badge */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                      <img 
                        src={partner?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + partner?.username} 
                        alt={partner?.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{booking.skill?.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {isTeacher ? 'Student' : 'Teacher'}: {partner?.name} (@{partner?.username})
                        </p>
                      </div>
                    </div>

                    <div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full uppercase ${
                        booking.status === 'accepted' ? 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/20 dark:text-yellow-450' :
                        booking.status === 'rescheduled' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400' :
                        booking.status === 'completed' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' :
                        'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>

                  {/* Card Body: Time particulars */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50/50 dark:bg-dark-950/20 text-xs">
                    <div>
                      <p className="text-slate-400 uppercase tracking-wider font-semibold">Date</p>
                      <p className="font-bold text-slate-700 dark:text-slate-250 mt-1">{new Date(booking.date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 uppercase tracking-wider font-semibold">Time Slot</p>
                      <p className="font-bold text-slate-700 dark:text-slate-250 mt-1">{booking.timeSlot?.start} - {booking.timeSlot?.end}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 uppercase tracking-wider font-semibold">Language</p>
                      <p className="font-bold text-slate-700 dark:text-slate-250 mt-1 capitalize">{booking.skill?.language || 'English'}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 uppercase tracking-wider font-semibold">Experience Level</p>
                      <p className="font-bold text-slate-700 dark:text-slate-250 mt-1 capitalize">{booking.skill?.experienceLevel || 'Intermediate'}</p>
                    </div>
                  </div>

                  {/* Reschedule description if active */}
                  {isRescheduled && (
                    <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-150/40 text-xs text-indigo-700 dark:text-indigo-300 flex items-start gap-2">
                      <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Rescheduling proposal pending:</p>
                        <p className="mt-1">Reason: "{booking.rescheduleDetails?.reason}"</p>
                        <p className="mt-0.5">Proposed slot: {new Date(booking.date).toLocaleDateString()} at {booking.timeSlot?.start} - {booking.timeSlot?.end}</p>
                      </div>
                    </div>
                  )}

                  {/* Actions Buttons panel */}
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-50 dark:border-dark-850">
                    
                    {/* 1. Pending Bookings: Teacher Accept/Reject */}
                    {booking.status === 'pending' && isTeacher && (
                      <>
                        <button
                          onClick={() => handleAction(dispatch(acceptBooking(booking._id)), 'Booking request accepted!')}
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <FiCheck /> Accept
                        </button>
                        <button
                          onClick={() => handleAction(dispatch(rejectBooking(booking._id)), 'Booking request rejected.')}
                          className="px-4 py-2 bg-red-650 hover:bg-red-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <FiX /> Decline
                        </button>
                      </>
                    )}

                    {/* 2. Rescheduled Bookings: Accept/Reject Reschedule (other party only) */}
                    {isRescheduled && !isProposedByMe && (
                      <>
                        <button
                          onClick={() => handleAction(dispatch(acceptRescheduleBooking(booking._id)), 'Rescheduled booking accepted!')}
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <FiCheck /> Accept New Slot
                        </button>
                        <button
                          onClick={() => handleAction(dispatch(rejectRescheduleBooking(booking._id)), 'Reschedule request rejected.')}
                          className="px-4 py-2 bg-red-650 hover:bg-red-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <FiX /> Decline Reschedule
                        </button>
                      </>
                    )}

                    {/* 3. Upcoming Bookings: Join Meeting Video Session */}
                    {booking.status === 'accepted' && (
                      <a
                        href={`https://meet.jit.si/SkillSwap-Session-${booking._id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm transition-colors"
                      >
                        <FiVideo /> Join Session
                      </a>
                    )}

                    {/* 4. Reschedule Proposal (Trigger inline form toggle) */}
                    {rescheduleData !== booking._id && (booking.status === 'pending' || booking.status === 'accepted') && (
                      <button
                        onClick={() => {
                          setRescheduleData(booking._id);
                          setRescheduleDate(booking.date.split('T')[0]);
                        }}
                        className="px-4 py-2 border border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-800 text-slate-700 dark:text-slate-350 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1"
                      >
                        <FiRefreshCw /> Reschedule
                      </button>
                    )}

                    {/* 5. Cancel Booking */}
                    {(booking.status === 'pending' || booking.status === 'accepted') && (
                      <button
                        onClick={() => {
                          if (window.confirm('Are you sure you want to cancel this booking?')) {
                            handleAction(dispatch(cancelBooking(booking._id)), 'Booking cancelled successfully.');
                          }
                        }}
                        className="px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/20 text-red-650 dark:text-red-400 text-xs font-semibold rounded-xl transition-colors"
                      >
                        Cancel Booking
                      </button>
                    )}

                    {/* 6. Leave Review (For completed bookings) */}
                    {booking.status === 'completed' && (
                      <button
                        onClick={() => setReviewBooking({ ...booking, currentUserId: user?._id })}
                        className="px-4 py-2 bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-450 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1"
                      >
                        <FiCalendar /> Leave Review
                      </button>
                    )}

                  </div>

                  {/* Inline Reschedule Form Details */}
                  {rescheduleData === booking._id && (
                    <div className="p-6 border border-slate-100 dark:border-dark-800 rounded-2xl bg-slate-50/50 dark:bg-dark-950/20 space-y-4">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-xs text-slate-750 dark:text-slate-300">Propose Reschedule Slot</h5>
                        <button onClick={() => setRescheduleData(null)} className="text-slate-400 hover:text-slate-600"><FiX /></button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">New Date</label>
                          <input 
                            type="date"
                            value={rescheduleDate}
                            onChange={(e) => setRescheduleDate(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Start Time</label>
                          <input 
                            type="text"
                            value={rescheduleStart}
                            onChange={(e) => setRescheduleStart(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">End Time</label>
                          <input 
                            type="text"
                            value={rescheduleEnd}
                            onChange={(e) => setRescheduleEnd(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Reason for Rescheduling</label>
                        <input 
                          type="text"
                          placeholder="e.g. Schedule conflict, emergency"
                          value={rescheduleReason}
                          onChange={(e) => setRescheduleReason(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-xs"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setRescheduleData(null)}
                          className="px-3 py-1.5 border rounded-lg text-[10px] font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => submitReschedule(booking._id)}
                          className="px-3 py-1.5 bg-brand-600 text-white rounded-lg text-[10px] font-semibold"
                        >
                          Submit Proposal
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              );
            })
          ) : (
            <div className="text-center py-20 border border-dashed border-slate-200 dark:border-dark-800 rounded-3xl bg-white dark:bg-dark-900">
              <FiCalendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h4 className="font-bold text-slate-700 dark:text-slate-350">No bookings found</h4>
              <p className="text-sm text-slate-450 mt-1">Bookings will appear here once requested or completed.</p>
            </div>
          )}
        </div>
      )}

      {/* Review Modal popup */}
      {reviewBooking && (
        <ReviewForm
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onSuccess={() => dispatch(fetchBookings(activeTab === 'all' ? '' : activeTab))}
        />
      )}
    </div>
  );
};

export default Bookings;
export { Bookings };
