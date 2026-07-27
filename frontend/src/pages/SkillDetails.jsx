import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSkillById, clearCurrentSkill, deleteSkill } from '../redux/slices/skillSlice';
import { setActiveChatPartner } from '../redux/slices/chatSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  FiStar, FiCalendar, FiMessageSquare, FiBook, FiUser, 
  FiClock, FiGlobe, FiAlertCircle, FiArrowLeft, FiTrash2, FiEdit3 
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import BookingModal from '../components/booking/BookingModal';

const SkillDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentSkill, currentReviews, loading } = useSelector((state) => state.skill);
  const { isAuthenticated, user: currentUser } = useSelector((state) => state.auth);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    dispatch(fetchSkillById(id));
    return () => {
      dispatch(clearCurrentSkill());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (currentSkill && currentSkill.images && currentSkill.images.length > 0) {
      setActiveImage(currentSkill.images[0]);
    }
  }, [currentSkill]);

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this listing permanently?')) {
      dispatch(deleteSkill(currentSkill._id))
        .unwrap()
        .then(() => {
          toast.success('Skill listing deleted successfully');
          navigate('/skills');
        })
        .catch((err) => {
          toast.error(err || 'Failed to delete listing');
        });
    }
  };

  const handleMessageInstructor = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to send messages');
      navigate('/login');
      return;
    }
    // Set active chat partner in Redux store and redirect
    dispatch(setActiveChatPartner(currentSkill.creator));
    navigate('/messages');
  };

  if (loading || !currentSkill) {
    return <LoadingSpinner size="lg" />;
  }

  const isOwner = currentUser?._id === currentSkill.creator?._id;

  return (
    <div className="space-y-8">
      {/* Back button */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center space-x-2 text-slate-500 hover:text-brand-600 transition-colors text-sm font-semibold"
      >
        <FiArrowLeft /> <span>Go Back</span>
      </button>

      {/* Main Grid: Details vs booking card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Media, Details, Reviews */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Header Info */}
          <div className="space-y-3">
            <span className="text-xs font-semibold px-3 py-1 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-full capitalize">
              {currentSkill.category ? currentSkill.category.name : 'Skill'}
            </span>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white leading-tight">
              {currentSkill.title}
            </h1>
            <div className="flex items-center space-x-4 text-sm text-slate-400">
              <span className="flex items-center gap-1 text-yellow-500 font-semibold">
                <FiStar className="fill-current" /> {currentSkill.averageRating || '0.0'} ({currentSkill.totalReviews} reviews)
              </span>
              <span>•</span>
              <span className="capitalize">Level: {currentSkill.experienceLevel}</span>
              <span>•</span>
              <span>Language: {currentSkill.language}</span>
            </div>
          </div>

          {/* Media Images */}
          <div className="space-y-3">
            {activeImage ? (
              <img
                src={activeImage}
                alt={currentSkill.title}
                className="w-full h-80 md:h-[400px] object-cover rounded-3xl border border-slate-100 dark:border-dark-850 shadow-sm"
              />
            ) : (
              <div className="w-full h-80 md:h-[400px] bg-gradient-to-br from-brand-100 to-indigo-50 dark:from-dark-800 dark:to-dark-850 rounded-3xl flex items-center justify-center text-brand-600 dark:text-brand-400">
                <FiBook className="w-16 h-16" />
              </div>
            )}
            
            {/* Thumbnails */}
            {currentSkill.images && currentSkill.images.length > 1 && (
              <div className="flex space-x-2">
                {currentSkill.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt="thumbnail"
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-16 object-cover rounded-xl border cursor-pointer hover:border-brand-500 transition-colors ${activeImage === img ? 'border-brand-650' : 'border-slate-200'}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-4">
            <h3 className="font-bold text-xl text-slate-800 dark:text-white">Description</h3>
            <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed whitespace-pre-line">
              {currentSkill.description}
            </p>
          </div>

          {/* Teacher Availability block */}
          <div className="p-6 rounded-2xl border border-slate-100 dark:border-dark-850 bg-slate-50/50 dark:bg-dark-900/30 space-y-3">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <FiClock className="text-brand-650" /> Schedule Availability
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {currentSkill.availability}
            </p>
          </div>

          {/* Reviews List */}
          <div className="space-y-6">
            <h3 className="font-bold text-xl text-slate-850 dark:text-white">Student Feedback</h3>
            
            <div className="space-y-4">
              {currentReviews.length > 0 ? (
                currentReviews.map((rev) => (
                  <div 
                    key={rev._id}
                    className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={rev.reviewer?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + rev.reviewer?.username} 
                          alt="reviewer"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-bold text-xs text-slate-700 dark:text-slate-300">{rev.reviewer?.name}</p>
                          <p className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-0.5 text-yellow-500 text-sm">
                        <FiStar className="fill-current" />
                        <span className="font-bold text-xs">{rev.rating}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed">
                      "{rev.reviewText}"
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 border border-dashed border-slate-200 dark:border-dark-800 rounded-3xl bg-white dark:bg-dark-900">
                  <FiStar className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-450">No reviews written for this listing yet.</p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Instructor Summary / CTA Panel */}
        <div className="space-y-6">
          
          {/* Action Card */}
          <div className="p-8 rounded-3xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm text-center space-y-6">
            <h4 className="font-bold text-lg text-slate-800 dark:text-white">Instructor</h4>
            
            <div className="flex flex-col items-center">
              <img
                src={currentSkill.creator?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + currentSkill.creator?.username}
                alt="instructor"
                className="w-16 h-16 rounded-full object-cover border shadow-sm mb-3"
              />
              <h5 className="font-bold text-slate-800 dark:text-slate-250">{currentSkill.creator?.name}</h5>
              <p className="text-xs text-slate-400">@{currentSkill.creator?.username}</p>
              
              <div className="flex items-center space-x-1 text-yellow-500 text-xs font-semibold mt-2">
                <FiStar className="fill-current" />
                <span>{currentSkill.creator?.averageRating || '0.0'} ({currentSkill.creator?.totalReviews || 0} reviews)</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-dark-800">
              {isOwner ? (
                <>
                  <button
                    onClick={() => navigate(`/skills/${currentSkill._id}/edit`)}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-dark-850 dark:hover:bg-dark-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
                  >
                    <FiEdit3 /> <span>Edit Listing</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full py-3 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/20 text-red-650 dark:text-red-400 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
                  >
                    <FiTrash2 /> <span>Delete Listing</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setBookingModalOpen(true)}
                    className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-103 flex items-center justify-center gap-2 text-sm"
                  >
                    <FiCalendar /> <span>Book Session</span>
                  </button>
                  <button
                    onClick={handleMessageInstructor}
                    className="w-full py-3 border border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-800 text-slate-700 dark:text-slate-250 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
                  >
                    <FiMessageSquare /> <span>Message Instructor</span>
                  </button>
                </>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Booking picker popup */}
      {bookingModalOpen && (
        <BookingModal
          skill={currentSkill}
          onClose={() => setBookingModalOpen(false)}
        />
      )}
    </div>
  );
};

export default SkillDetails;
export { SkillDetails };
