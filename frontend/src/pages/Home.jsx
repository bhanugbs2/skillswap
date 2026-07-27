import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories, fetchTrendingSkills } from '../redux/slices/skillSlice';
import { motion } from 'framer-motion';
import { 
  FiChevronDown, FiBook, FiCheckCircle, FiUsers, FiClock, FiStar, FiChevronRight 
} from 'react-icons/fi';
import Footer from '../components/common/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { categories, trending, loading } = useSelector((state) => state.skill);

  const [activeFaq, setActiveFaq] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchTrendingSkills());
  }, [dispatch]);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: 'How does SkillSwap work?',
      a: 'SkillSwap is a mutual exchange platform. You can list skills you excel at to teach others, and search for teachers to learn new skills. You connect via direct bookings and chat.'
    },
    {
      q: 'Is there a cost to join or learn?',
      a: 'Joining the community is entirely free! SkillSwap operates on a point or direct exchange basis: teach a skill, earn credits, and spend them to learn from others.'
    },
    {
      q: 'How do video sessions work?',
      a: 'Once a booking is accepted by a teacher, a secure Jitsi Meet link is generated automatically inside your booking dashboard. At the scheduled time, both click "Join Session" to start.'
    },
    {
      q: 'Who can be a teacher?',
      a: 'Anyone! We believe everyone has a unique talent to share, whether it is coding in React, baking sourdough bread, playing the guitar, or speaking conversational French.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-dark-950 transition-colors">
      {/* 1. Hero Section */}
      <section className="relative px-6 py-20 md:py-32 overflow-hidden flex flex-col items-center text-center">
        {/* Blurred gradient circles */}
        <div className="absolute top-10 left-10 w-96 h-96 bg-brand-400/20 dark:bg-brand-900/10 rounded-full blur-[80px] -z-10" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-900/10 rounded-full blur-[80px] -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl space-y-6"
        >
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-brand-100 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border border-brand-200/50">
            Join the Global Learning Community
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Learn. Teach. <br />
            <span className="bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-300">
              Grow Together.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Swap your knowledge with experts around the globe. Teach what you love and learn what you need—absolutely free.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => navigate('/skills')}
              className="w-full sm:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-full shadow-lg shadow-brand-500/25 transition-all hover:scale-105"
            >
              Explore Skills
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="w-full sm:w-auto px-8 py-4 glass text-slate-800 dark:text-slate-100 font-semibold rounded-full hover:bg-white/60 dark:hover:bg-dark-800/60 transition-all border border-slate-200 dark:border-dark-800 hover:scale-105"
            >
              Become a Teacher
            </button>
          </div>
        </motion.div>
      </section>

      {/* 2. Features Grid */}
      <section className="px-6 py-16 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16 space-y-2">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Why SkillSwap?</h2>
          <p className="text-slate-500 dark:text-slate-400">Everything you need to exchange knowledge seamlessly.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'Interactive Bookings', desc: 'Schedule standard 1-on-1 calls through calendar slots verified in real-time.', icon: FiClock },
            { title: 'Live Jitsi Video Calls', desc: 'Hold integrated sessions with automated timers and screen-sharing tools.', icon: FiBook },
            { title: 'Real-time Chatting', desc: 'Clarify details, coordinate times, and share documents inside our chat.', icon: FiUsers }
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="p-8 rounded-2xl glass-card border border-white/40 dark:border-white/5 transition-all hover:scale-[1.02]">
                <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-950 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-6">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Categories Grid */}
      <section className="px-6 py-16 bg-slate-100/50 dark:bg-dark-900/30 transition-colors">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Categories</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Discover skills by area of interest.</p>
            </div>
            <button 
              onClick={() => navigate('/skills')} 
              className="text-brand-600 dark:text-brand-400 font-semibold hover:underline flex items-center gap-1"
            >
              See All <FiChevronRight />
            </button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.slice(0, 12).map((cat) => (
                <div
                  key={cat._id}
                  onClick={() => navigate(`/skills?category=${cat.slug}`)}
                  className="p-6 rounded-2xl glass border border-slate-100 dark:border-dark-800 text-center cursor-pointer hover:border-brand-500 dark:hover:border-brand-500 transition-all hover:shadow-lg hover:scale-[1.03]"
                >
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-200 capitalize">{cat.name}</p>
                  <p className="text-xs text-slate-400 mt-1">Browse skills</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Trending Skills */}
      <section className="px-6 py-16 max-w-7xl mx-auto w-full">
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Trending Skills</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Top-rated lessons in our community right now.</p>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {trending.map((skill) => (
              <div
                key={skill._id}
                onClick={() => navigate(`/skills/${skill._id}`)}
                className="rounded-2xl border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col hover:scale-[1.01]"
              >
                {skill.images && skill.images[0] ? (
                  <img
                    src={skill.images[0]}
                    alt={skill.title}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-brand-100 to-indigo-50 dark:from-dark-800 dark:to-dark-850 flex items-center justify-center text-brand-600 dark:text-brand-400">
                    <FiBook className="w-10 h-10" />
                  </div>
                )}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-full">
                      {skill.category ? skill.category.name : 'Skill'}
                    </span>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mt-3 line-clamp-2">
                      {skill.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-50 dark:border-dark-800 pt-4 mt-6">
                    <div className="flex items-center space-x-2">
                      <img
                        src={skill.creator?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + skill.creator?.username}
                        alt={skill.creator?.name}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                        {skill.creator?.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 text-yellow-500 text-sm font-semibold">
                      <FiStar className="fill-current" />
                      <span>{skill.averageRating || '0.0'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. FAQs Accordion */}
      <section className="px-6 py-16 bg-slate-100/50 dark:bg-dark-900/30 transition-colors">
        <div className="max-w-3xl mx-auto w-full">
          <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="border border-slate-200 dark:border-dark-800 rounded-2xl bg-white dark:bg-dark-900 overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between p-6 text-left font-semibold text-slate-800 dark:text-slate-250 focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <FiChevronDown className={`w-5 h-5 transition-transform duration-300 ${activeFaq === idx ? 'rotate-185' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="p-6 pt-0 border-t border-slate-100 dark:border-dark-800 text-sm text-slate-500 dark:text-slate-450 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;
export { Home };
