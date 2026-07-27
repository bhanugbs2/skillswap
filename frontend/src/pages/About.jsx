import { motion } from 'framer-motion';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-12 py-8">
      {/* Introduction */}
      <div className="text-center space-y-4">
        <span className="text-xs font-semibold px-3 py-1 bg-brand-50 text-brand-600 rounded-full dark:bg-brand-950/40 dark:text-brand-400">
          Our Vision
        </span>
        <h2 className="text-3xl md:text-5xl font-extrabold text-slate-800 dark:text-white leading-tight">
          Learn. Teach. Grow Together.
        </h2>
        <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          SkillSwap is a global community of curious learners and generous instructors trading knowledge, building talents, and growing side-by-side.
        </p>
      </div>

      {/* Grid Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-850 dark:text-white">Mutual Trade Model</h3>
          <p className="text-xs text-slate-450 leading-relaxed">
            We believe education should be accessible. By listing your skills to tutor others, you earn credits that can be directly spent to book lessons from other professionals, bypassing financial boundaries.
          </p>
        </div>

        <div className="p-8 rounded-3xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-850 dark:text-white">Integrated Learning</h3>
          <p className="text-xs text-slate-450 leading-relaxed">
            Our platform provides built-in real-time chat messengers, calendar schedulers, automatic review aggregates, and secure video-calling Jitsi Meet links to facilitate direct, immersive learning.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
export { About };
