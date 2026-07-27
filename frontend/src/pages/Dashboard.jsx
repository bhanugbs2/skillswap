import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { motion } from 'framer-motion';
import { 
  FiClock, FiCheckCircle, FiBook, FiStar, FiCalendar, FiArrowRight, FiUser 
} from 'react-icons/fi';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/users/dashboard');
        setAnalytics(res.data.analytics);
      } catch (err) {
        console.error('Error fetching dashboard analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const isTeacher = user?.role === 'teacher';

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-brand-600 to-indigo-500 rounded-3xl p-8 text-white shadow-xl shadow-brand-500/10 relative overflow-hidden">
        <div className="absolute right-[-5%] bottom-[-20%] w-64 h-64 bg-white/10 rounded-full blur-2xl" />
        <h2 className="text-2xl md:text-3xl font-extrabold">Welcome back, {user?.name}!</h2>
        <p className="text-brand-100 mt-2 max-w-lg">
          {isTeacher 
            ? 'Here is an overview of your teachings, pending session booking requests, and rating statistics.' 
            : 'Manage your bookings, join upcoming live video sessions, and swap knowledge with global tutors.'}
        </p>
      </div>

      {/* Stats Cards Grid */}
      {isTeacher ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {/* Card 1 */}
          <motion.div variants={itemVariants} className="p-6 rounded-2xl glass-card border border-white/40 dark:border-white/5 shadow-sm flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Completed Sessions</span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{analytics?.totalSessions || 0}</span>
              <FiCheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants} className="p-6 rounded-2xl glass-card border border-white/40 dark:border-white/5 shadow-sm flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Pending Bookings</span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{analytics?.pendingBookings || 0}</span>
              <FiClock className="w-6 h-6 text-yellow-500" />
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants} className="p-6 rounded-2xl glass-card border border-white/40 dark:border-white/5 shadow-sm flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Skills</span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{analytics?.activeSkillsCount || 0}</span>
              <FiBook className="w-6 h-6 text-brand-500" />
            </div>
          </motion.div>

          {/* Card 4 */}
          <motion.div variants={itemVariants} className="p-6 rounded-2xl glass-card border border-white/40 dark:border-white/5 shadow-sm flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Average Rating</span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{analytics?.rating || '0.0'}</span>
              <FiStar className="w-6 h-6 text-yellow-500 fill-current" />
            </div>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Card 1 */}
          <motion.div variants={itemVariants} className="p-6 rounded-2xl glass-card border border-white/40 dark:border-white/5 shadow-sm flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Sessions Booked</span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{analytics?.totalBookings || 0}</span>
              <FiCalendar className="w-6 h-6 text-brand-500" />
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants} className="p-6 rounded-2xl glass-card border border-white/40 dark:border-white/5 shadow-sm flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Sessions Completed</span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{analytics?.completedSessions || 0}</span>
              <FiCheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants} className="p-6 rounded-2xl glass-card border border-white/40 dark:border-white/5 shadow-sm flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Pending Bookings</span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{analytics?.pendingRequests || 0}</span>
              <FiClock className="w-6 h-6 text-yellow-500" />
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Grid: Upcoming Sessions & User Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left/Middle Column: Upcoming Sessions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Upcoming Sessions</h3>
            <button 
              onClick={() => navigate('/bookings')}
              className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              Manage Bookings <FiArrowRight />
            </button>
          </div>

          <div className="space-y-4">
            {analytics?.upcomingSessions && analytics.upcomingSessions.length > 0 ? (
              analytics.upcomingSessions.map((session) => {
                const partner = isTeacher ? session.student : session.teacher;
                return (
                  <div 
                    key={session._id}
                    className="p-5 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-4">
                      <img 
                        src={partner?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + partner?.username}
                        alt="partner"
                        className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-dark-850"
                      />
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{session.skill?.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {isTeacher ? 'Student' : 'Teacher'}: {partner?.name} (@{partner?.username})
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-sm text-slate-700 dark:text-slate-350">{new Date(session.date).toLocaleDateString()}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{session.timeSlot?.start} - {session.timeSlot?.end}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 border border-dashed border-slate-200 dark:border-dark-800 rounded-2xl bg-white dark:bg-dark-900">
                <FiCalendar className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-400">No upcoming learning sessions scheduled.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Dynamic Panel (Reviews for Teacher, Info block for Student) */}
        <div className="space-y-6">
          {isTeacher ? (
            <>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Recent Reviews</h3>
              <div className="space-y-4">
                {analytics?.reviews && analytics.reviews.length > 0 ? (
                  analytics.reviews.map((rev) => (
                    <div 
                      key={rev._id}
                      className="p-5 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <img 
                            src={rev.reviewer?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + rev.reviewer?.username} 
                            alt="reviewer"
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="font-semibold text-xs text-slate-700 dark:text-slate-300">{rev.reviewer?.name}</span>
                        </div>
                        <div className="flex items-center space-x-0.5 text-yellow-500 text-xs">
                          <FiStar className="fill-current" />
                          <span className="font-bold">{rev.rating}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed italic">
                        "{rev.reviewText}"
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 border border-dashed border-slate-200 dark:border-dark-800 rounded-2xl bg-white dark:bg-dark-900">
                    <FiStar className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-400">No review ratings received yet.</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Platform Activity Feed</h3>
              <div className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 space-y-4">
                <div className="flex items-start space-x-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                  <p>Check the <Link to="/skills" className="text-brand-600 dark:text-brand-400 font-semibold hover:underline">Browse Skills</Link> directory to find trending classes.</p>
                </div>
                <div className="flex items-start space-x-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                  <p>Complete your user profile info under Settings to build matching search compatibility tags.</p>
                </div>
                <div className="flex items-start space-x-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                  <p>Ensure your browser supports microphone/camera settings for Jitsi video-call sessions.</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
export { Dashboard };
