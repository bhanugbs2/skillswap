const Footer = () => {
  return (
    <footer className="border-t border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-950 py-8 px-6 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-center md:text-left">
        <div className="mb-4 md:mb-0">
          <p className="text-2xl font-bold bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-300">
            SkillSwap
          </p>
          <p className="text-sm text-slate-400 mt-1">Learn. Teach. Grow Together.</p>
        </div>
        <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-6 text-sm text-slate-400 dark:text-slate-500">
          <span className="cursor-default">© {new Date().getFullYear()} SkillSwap. All rights reserved.</span>
          <a href="/about" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">About Us</a>
          <a href="/contact" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Contact Support</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
export { Footer };
