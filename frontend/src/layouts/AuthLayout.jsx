import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-950 p-4 md:p-8 transition-colors relative overflow-hidden">
      {/* Decorative blurred backdrops */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-brand-200/40 dark:bg-brand-950/20 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-indigo-200/40 dark:bg-indigo-950/20 rounded-full blur-[100px] -z-10" />

      <div className="w-full max-w-md rounded-3xl p-8 glass-card border border-white/40 dark:border-white/5 transition-all">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-300">
            SkillSwap
          </h2>
          <p className="text-xs text-slate-400 mt-1">Learn. Teach. Grow Together.</p>
        </div>
        
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
export { AuthLayout };
