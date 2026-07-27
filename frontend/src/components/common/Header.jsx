import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice';
import { fetchNotifications } from '../../redux/slices/notificationSlice';
import { fetchChatThreads } from '../../redux/slices/chatSlice';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiSun, FiMoon, FiBell, FiMessageSquare, 
  FiUser, FiLogOut, FiSettings, FiGrid, FiSearch, FiMenu, FiX 
} from 'react-icons/fi';

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notification);
  const { chats } = useSelector((state) => state.chat);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark' || 
    (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync theme to DOM
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Periodically fetch notifications & messages if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotifications());
      dispatch(fetchChatThreads());
      
      const interval = setInterval(() => {
        dispatch(fetchNotifications());
        dispatch(fetchChatThreads());
      }, 30000); // 30s polling fallback for socket reconnects
      
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, dispatch]);

  const handleLogout = () => {
    dispatch(logoutUser()).then(() => {
      navigate('/login');
    });
    setDropdownOpen(false);
  };

  const totalUnreadChats = chats.reduce((acc, curr) => acc + (curr.unreadCount || 0), 0);

  return (
    <nav className="glass-nav sticky top-0 z-50 px-6 py-4 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-300">
            SkillSwap
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/skills" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 font-medium transition-colors">
            Browse Skills
          </Link>
          <Link to="/search" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 font-medium transition-colors flex items-center gap-1">
            <FiSearch className="inline" /> Search
          </Link>
          <Link to="/about" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 font-medium transition-colors">
            About
          </Link>
          <Link to="/contact" className="text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 font-medium transition-colors">
            Contact
          </Link>
        </div>

        {/* Right Side Icons */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
          </button>

          {isAuthenticated ? (
            <>
              {/* Inbox Icon */}
              <Link 
                to="/messages" 
                className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <FiMessageSquare className="w-5 h-5" />
                {totalUnreadChats > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {totalUnreadChats}
                  </span>
                )}
              </Link>

              {/* Notification Bell */}
              <Link 
                to="/notifications" 
                className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <FiBell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-brand-600 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </Link>

              {/* Profile Dropdown Trigger */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <img
                    src={user?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user?.username}
                    alt="avatar"
                    className="w-8 h-8 rounded-full border border-brand-200 object-cover"
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-48 rounded-2xl glass shadow-xl border border-slate-100 dark:border-dark-800 py-2 text-slate-700 dark:text-slate-200"
                    >
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-dark-800">
                        <p className="font-semibold truncate">{user?.name}</p>
                        <p className="text-xs text-slate-400 truncate">@{user?.username}</p>
                      </div>

                      <Link 
                        to="/dashboard" 
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800 text-sm font-medium transition-colors"
                      >
                        <FiGrid className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>

                      <Link 
                        to={`/profile/${user?.username}`} 
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800 text-sm font-medium transition-colors"
                      >
                        <FiUser className="w-4 h-4" />
                        <span>My Profile</span>
                      </Link>

                      <Link 
                        to="/settings" 
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800 text-sm font-medium transition-colors"
                      >
                        <FiSettings className="w-4 h-4" />
                        <span>Settings</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 text-sm font-medium transition-colors text-left"
                      >
                        <FiLogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="hidden md:flex items-center space-x-3">
              <Link to="/login" className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                Log In
              </Link>
              <Link to="/signup" className="px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-full shadow-lg shadow-brand-500/20 transition-all hover:scale-105">
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Menu Icon */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-600 dark:text-slate-300"
          >
            {mobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-100 dark:border-dark-800 mt-4 py-4 space-y-3"
          >
            <Link to="/skills" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-lg text-slate-600 dark:text-slate-300">
              Browse Skills
            </Link>
            <Link to="/search" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-lg text-slate-600 dark:text-slate-300">
              Search
            </Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-lg text-slate-600 dark:text-slate-300">
              About
            </Link>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-lg text-slate-600 dark:text-slate-300">
              Contact
            </Link>

            {!isAuthenticated && (
              <div className="flex flex-col space-y-2 pt-2 px-4">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-2 text-slate-700 dark:text-slate-300 font-semibold">
                  Log In
                </Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-2 bg-brand-600 text-white rounded-full font-semibold">
                  Sign Up
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Header;
export { Header };
