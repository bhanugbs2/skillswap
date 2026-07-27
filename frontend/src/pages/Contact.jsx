import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiMail, FiMessageSquare, FiSend, FiAlertCircle } from 'react-icons/fi';

const Contact = () => {
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { name: '', email: '', subject: '', message: '' }
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    // Simulate support submission
    setTimeout(() => {
      toast.success('Your message has been received! Our support team will respond shortly.');
      reset();
      setSubmitting(false);
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-850 rounded-3xl p-8 shadow-sm transition-colors">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Contact Platform Support</h2>
        <p className="text-sm text-slate-400 mt-1">Have feedback or run into bugs? Send us a ticket details.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Name</label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              className={`w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none focus:border-brand-500 transition-colors ${errors.name ? 'border-red-500' : ''}`}
              {...register('name', { required: 'Name is required' })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              placeholder="e.g. john@example.com"
              className={`w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none focus:border-brand-500 transition-colors ${errors.email ? 'border-red-500' : ''}`}
              {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Subject</label>
          <input
            type="text"
            placeholder="e.g. Booking reschedule query"
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none"
            {...register('subject', { required: 'Subject is required' })}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Message</label>
          <textarea
            rows={5}
            placeholder="Write details of your query..."
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none"
            {...register('message', { required: 'Message body is required' })}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2 text-sm"
        >
          <FiSend /> <span>{submitting ? 'Sending...' : 'Send Message'}</span>
        </button>

      </form>
    </div>
  );
};

export default Contact;
export { Contact };
