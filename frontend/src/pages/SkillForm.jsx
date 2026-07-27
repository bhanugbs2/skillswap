import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { createSkill, updateSkill, fetchSkillById, fetchCategories } from '../redux/slices/skillSlice';
import toast from 'react-hot-toast';
import { FiBook, FiImage, FiFileText, FiArrowLeft, FiAlertCircle } from 'react-icons/fi';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SkillForm = () => {
  const { id } = useParams(); // if present, we are in Edit Mode
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isEditMode = !!id;
  const { categories, currentSkill, loading } = useSelector((state) => state.skill);

  const [images, setImages] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      description: '',
      category: '',
      experienceLevel: 'intermediate',
      language: '',
      availability: ''
    }
  });

  useEffect(() => {
    dispatch(fetchCategories());
    if (isEditMode) {
      dispatch(fetchSkillById(id))
        .unwrap()
        .then((data) => {
          const s = data.skill;
          setValue('title', s.title);
          setValue('description', s.description);
          setValue('category', s.category?._id || s.category);
          setValue('experienceLevel', s.experienceLevel);
          setValue('language', s.language);
          setValue('availability', s.availability);
        })
        .catch(() => {
          toast.error('Listing not found');
          navigate('/skills');
        });
    }
  }, [id, isEditMode, dispatch, setValue, navigate]);

  const handleImagesChange = (e) => {
    setImages(Array.from(e.target.files));
  };

  const handleCertificatesChange = (e) => {
    setCertificates(Array.from(e.target.files));
  };

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('experienceLevel', data.experienceLevel);
    formData.append('language', data.language);
    formData.append('availability', data.availability);

    // Append files
    images.forEach(img => formData.append('images', img));
    certificates.forEach(cert => formData.append('certificates', cert));

    if (isEditMode) {
      dispatch(updateSkill({ id, formData }))
        .unwrap()
        .then(() => {
          toast.success('Skill updated! Pending admin approval.');
          navigate('/skills');
        })
        .catch(err => toast.error(err || 'Failed to update skill'));
    } else {
      dispatch(createSkill(formData))
        .unwrap()
        .then(() => {
          toast.success('Skill created! Pending admin approval.');
          navigate('/skills');
        })
        .catch(err => toast.error(err || 'Failed to list skill'));
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-850 rounded-3xl p-8 shadow-sm transition-colors">
      
      {/* Back button */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center space-x-2 text-slate-500 hover:text-brand-650 transition-colors text-sm font-semibold"
      >
        <FiArrowLeft /> <span>Go Back</span>
      </button>

      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          {isEditMode ? 'Edit Skill Listing' : 'List a New Skill'}
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          {isEditMode ? 'Modify details for your listed skill.' : 'Offer your expertise to the SkillSwap community.'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Skill Title</label>
          <input
            type="text"
            placeholder="e.g. Master React Hooks and Context API"
            className={`w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors ${errors.title ? 'border-red-500' : ''}`}
            {...register('title', { 
              required: 'Title is required',
              maxLength: { value: 100, message: 'Cannot exceed 100 characters' }
            })}
          />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>

        {/* Category & Experience Level */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Category</label>
            <select
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors"
              {...register('category', { required: 'Please select a category' })}
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Experience Level</label>
            <select
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition-colors"
              {...register('experienceLevel')}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </div>
        </div>

        {/* Language & Availability */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Teaching Language</label>
            <input
              type="text"
              placeholder="e.g. English, Spanish"
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
              {...register('language', { required: 'Language is required' })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Weekly Schedule Availability</label>
            <input
              type="text"
              placeholder="e.g. Sat & Sun 09:00 - 14:00"
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
              {...register('availability', { required: 'Availability is required' })}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</label>
          <textarea
            rows={5}
            placeholder="Describe what you'll teach in detail. Minimum 20 characters."
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            {...register('description', { 
              required: 'Description is required',
              minLength: { value: 20, message: 'Description must be at least 20 characters' }
            })}
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
        </div>

        {/* File Selectors (Images & Certificates) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50 dark:border-dark-800">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
              <FiImage /> Skill Images
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImagesChange}
              className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
              <FiFileText /> Supporting Certificates
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,image/*"
              onChange={handleCertificatesChange}
              className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
        >
          {loading ? 'Submitting details...' : 'Submit Listing'}
        </button>

      </form>
    </div>
  );
};

export default SkillForm;
export { SkillForm };
