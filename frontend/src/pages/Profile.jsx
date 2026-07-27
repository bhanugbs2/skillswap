import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setActiveChatPartner } from '../redux/slices/chatSlice';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  FiMapPin, FiGlobal, FiLinkedin, FiGithub, FiTwitter, 
  FiStar, FiMessageSquare, FiCalendar, FiShare2, FiBookmark 
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import BookingModal from '../components/booking/BookingModal';

const Profile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);

  const [profileUser, setProfileUser] = useState(null);
  const [skills, setSkills] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingSkill, setBookingSkill] = useState(null); // Skill selected to book

  useEffect(() => {
    const fetchPublicProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/profile/${username}`);
        setProfileUser(res.data.user);
        setSkills(res.data.skills || []);
        setReviews(res.data.reviews || []);
      } catch (err) {
        toast.error('Failed to load profile details');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchPublicProfile();
  }, [username, navigate]);

  const copyProfileLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Profile URL copied to clipboard!');
  };

  const handleMessageUser = () => {
    if (!currentUser) {
      toast.error('Please log in to send messages');
      navigate('/login');
      return;
    }
    if (currentUser._id === profileUser._id) {
      toast.error('You cannot message yourself');
      return;
    }
    // Set active chat partner in Redux store and redirect to messaging route
    dispatch(setActiveChatPartner(profileUser));
    navigate('/messages');
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  const isOwnProfile = currentUser?._id === profileUser?._id;

  return (
    <div className="space-y-8">
      {/* Header Profile card */}
      <div className="relative rounded-3xl border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 p-8 shadow-sm flex flex-col md:flex-row items-center md:items-start justify-between gap-6 transition-colors">
        
        {/* Left: Avatar, Name, Bio */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
          <img
            src={profileUser?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + profileUser?.username}
            alt={profileUser?.name}
            className="w-24 h-24 rounded-full border border-slate-200 object-cover shadow-sm"
          />
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{profileUser?.name}</h2>
              <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-dark-800 text-slate-500 rounded capitalize">
                {profileUser?.role}
              </span>
            </div>
            <p className="text-slate-400 text-sm">@{profileUser?.username}</p>

            {/* Location */}
            {(profileUser?.location?.city || profileUser?.location?.country) && (
              <p className="text-xs text-slate-400 flex items-center justify-center md:justify-start gap-1">
                <FiMapPin /> {profileUser.location.city}, {profileUser.location.country}
              </p>
            )}

            <p className="text-sm text-slate-600 dark:text-slate-350 max-w-xl pt-2 leading-relaxed">
              {profileUser?.bio || 'This user has not written a bio introduction yet.'}
            </p>
          </div>
        </div>

        {/* Right: Buttons / Actions */}
        <div className="flex flex-row md:flex-col gap-3 shrink-0">
          <button
            onClick={copyProfileLink}
            className="p-3 rounded-xl border border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-800 text-slate-500 dark:text-slate-300 transition-colors"
            title="Share Profile"
          >
            <FiShare2 className="w-5 h-5" />
          </button>
          {!isOwnProfile && (
            <button
              onClick={handleMessageUser}
              className="px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/10 transition-colors flex items-center gap-2"
            >
              <FiMessageSquare /> <span>Message</span>
            </button>
          )}
          {isOwnProfile && (
            <button
              onClick={() => navigate('/settings')}
              className="px-5 py-3 border border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Details / Teaching Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Education, Experience, Certificates */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Social Links */}
          <div className="p-6 rounded-3xl border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 shadow-sm space-y-4">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Social Links</h3>
            <div className="space-y-3">
              {profileUser?.socialLinks?.website && (
                <a href={profileUser.socialLinks.website} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-slate-500 hover:text-brand-600 text-sm">
                  <FiGlobal /> <span className="truncate">{profileUser.socialLinks.website}</span>
                </a>
              )}
              {profileUser?.socialLinks?.linkedin && (
                <a href={profileUser.socialLinks.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-slate-500 hover:text-brand-600 text-sm">
                  <FiLinkedin /> <span className="truncate">LinkedIn</span>
                </a>
              )}
              {profileUser?.socialLinks?.github && (
                <a href={profileUser.socialLinks.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-slate-500 hover:text-brand-600 text-sm">
                  <FiGithub /> <span className="truncate">GitHub</span>
                </a>
              )}
              {profileUser?.socialLinks?.twitter && (
                <a href={profileUser.socialLinks.twitter} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-slate-500 hover:text-brand-600 text-sm">
                  <FiTwitter /> <span className="truncate">Twitter</span>
                </a>
              )}
              {!profileUser?.socialLinks?.website && !profileUser?.socialLinks?.linkedin && !profileUser?.socialLinks?.github && !profileUser?.socialLinks?.twitter && (
                <p className="text-xs text-slate-400">No social web links added.</p>
              )}
            </div>
          </div>

          {/* Education & Experience */}
          <div className="p-6 rounded-3xl border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 shadow-sm space-y-6">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Professional Experience</h3>
            <div className="space-y-4">
              {profileUser?.experience && profileUser.experience.length > 0 ? (
                profileUser.experience.map((exp, idx) => (
                  <div key={idx} className="border-l-2 border-slate-100 dark:border-dark-800 pl-4 space-y-1">
                    <p className="font-bold text-sm text-slate-700 dark:text-slate-200">{exp.title}</p>
                    <p className="text-xs text-slate-400">{exp.company}</p>
                    <p className="text-xs text-slate-400">
                      {exp.startDate ? new Date(exp.startDate).getFullYear() : ''} - {exp.endDate ? new Date(exp.endDate).getFullYear() : 'Present'}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No work experience listed.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Skills Listings & Reviews */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Skill lists */}
          <div className="space-y-4">
            <h3 className="font-bold text-xl text-slate-800 dark:text-white">Teaching Skill Listings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {skills.length > 0 ? (
                skills.map((skill) => (
                  <div 
                    key={skill._id}
                    className="p-6 rounded-3xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-full">
                        {skill.category ? skill.category.name : 'Skill'}
                      </span>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 mt-2 line-clamp-2">{skill.title}</h4>
                      <p className="text-xs text-slate-450 mt-1 line-clamp-3">{skill.description}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-50 dark:border-dark-800 pt-4 mt-6">
                      <div className="flex items-center space-x-1 text-yellow-500 text-sm font-semibold">
                        <FiStar className="fill-current" />
                        <span>{skill.averageRating || '0.0'}</span>
                      </div>
                      {!isOwnProfile && (
                        <button
                          onClick={() => setBookingSkill(skill)}
                          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm"
                        >
                          <FiCalendar /> <span>Book Session</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-12 border border-dashed border-slate-200 dark:border-dark-800 rounded-3xl bg-white dark:bg-dark-900">
                  <FiBookmark className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">This user is not offering active teaching listings.</p>
                </div>
              )}
            </div>
          </div>

          {/* User Reviews list */}
          <div className="p-6 rounded-3xl border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 shadow-sm space-y-6">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Community Reviews ({reviews.length})</h3>
            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map((rev) => (
                  <div key={rev._id} className="border-b border-slate-50 dark:border-dark-850 pb-4 last:border-b-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <img 
                          src={rev.reviewer?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + rev.reviewer?.username} 
                          alt="reviewer"
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <span className="font-semibold text-xs text-slate-700 dark:text-slate-350">{rev.reviewer?.name}</span>
                      </div>
                      <div className="flex items-center space-x-0.5 text-yellow-500 text-xs font-semibold">
                        <FiStar className="fill-current" />
                        <span>{rev.rating}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 italic">"{rev.reviewText}"</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No review ratings received yet.</p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Booking picker popup */}
      {bookingSkill && (
        <BookingModal
          skill={bookingSkill}
          onClose={() => setBookingSkill(null)}
        />
      )}
    </div>
  );
};

export default Profile;
export { Profile };
