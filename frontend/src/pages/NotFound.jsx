import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-dark-950 p-6 text-center transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md space-y-6"
      >
        <h1 className="text-9xl font-extrabold text-brand-600 dark:text-brand-400">404</h1>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Page Not Found</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-105"
        >
          Return Home
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
export { NotFound };
