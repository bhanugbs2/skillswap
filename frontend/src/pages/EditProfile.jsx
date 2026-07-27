import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiCamera, FiAlertCircle } from 'react-icons/fi';
import LoadingSpinner from '../components/common/LoadingSpinner';

const EditProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  const [previewImage, setPreviewImage] = useState(user?.profilePicture || '');
  const [selectedFile, setSelectedFile] = useState(null);

  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      location: {
        city: user?.location?.city || '',
        country: user?.location?.country || ''
      },
      skills: user?.skills ? user.skills.join(', ') : '',
      experience: user?.experience || [],
      education: user?.education || []
    }
  });

  const { fields: expFields, append: expAppend, remove: expRemove } = useFieldArray({
    control,
    name: 'experience'
  });

  const { fields: eduFields, append: eduAppend, remove: eduRemove } = useFieldArray({
    control,
    name: 'education'
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('phone', data.phone);
    formData.append('bio', data.bio);
    formData.append('location', JSON.stringify(data.location));
    
    // Parse skills text back into array
    const skillsArray = data.skills
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    formData.append('skills', JSON.stringify(skillsArray));
    formData.append('experience', JSON.stringify(data.experience));
    formData.append('education', JSON.stringify(data.education));

    if (selectedFile) {
      formData.append('profilePicture', selectedFile);
    }

    dispatch(updateProfile(formData))
      .unwrap()
      .then(() => {
        toast.success('Profile updated successfully!');
        navigate(`/profile/${user.username}`);
      })
      .catch((err) => {
        toast.error(err || 'Failed to update profile');
      });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-850 rounded-3xl p-8 shadow-sm transition-colors">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Edit Profile Details</h2>
        <p className="text-sm text-slate-400 mt-1">Keep your professional summary up to date.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Profile Picture Upload */}
        <div className="flex flex-col items-center sm:flex-row gap-6">
          <div className="relative group">
            <img
              src={previewImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user?.username}
              alt="Avatar Preview"
              className="w-24 h-24 rounded-full object-cover border border-slate-200 shadow-sm"
            />
            <label className="absolute inset-0 flex items-center justify-center bg-slate-900/40 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
              <FiCamera className="w-6 h-6 text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-250">Profile Picture</p>
            <p className="text-xs text-slate-400 mt-1">Recommended square format. Supports PNG, JPG, or JPEG.</p>
          </div>
        </div>

        {/* Basic Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
              {...register('name', { required: 'Name is required' })}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Phone Number</label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
              {...register('phone')}
            />
          </div>
        </div>

        {/* Location */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">City</label>
            <input
              type="text"
              placeholder="e.g. San Francisco"
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
              {...register('location.city')}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Country</label>
            <input
              type="text"
              placeholder="e.g. USA"
              className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
              {...register('location.country')}
            />
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bio Summary</label>
          <textarea
            rows={3}
            placeholder="Tell the community about your interests and goals..."
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            {...register('bio')}
          />
        </div>

        {/* Skills input list */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Skills Tags (Comma-separated)</label>
          <input
            type="text"
            placeholder="e.g. React, Node.js, CSS Grid, Photoshop"
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            {...register('skills')}
          />
        </div>

        {/* Experience List Array */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-t border-slate-50 dark:border-dark-800 pt-6">
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Professional Experience</h4>
            <button
              type="button"
              onClick={() => expAppend({ title: '', company: '', description: '' })}
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              <FiPlus /> Add Job
            </button>
          </div>

          {expFields.map((field, index) => (
            <div key={field.id} className="p-4 border border-slate-100 dark:border-dark-800 rounded-2xl relative space-y-4 bg-slate-50/50 dark:bg-dark-950/20">
              <button
                type="button"
                onClick={() => expRemove(index)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
              >
                <FiTrash2 />
              </button>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    placeholder="Job Title"
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-xs"
                    {...register(`experience.${index}.title`, { required: 'Job title is required' })}
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Company"
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-xs"
                    {...register(`experience.${index}.company`, { required: 'Company is required' })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/20 transition-all hover:scale-[1.01] flex items-center justify-center space-x-2"
        >
          {loading ? 'Saving Changes...' : 'Save Settings'}
        </button>

      </form>
    </div>
  );
};

export default EditProfile;
export { EditProfile };
