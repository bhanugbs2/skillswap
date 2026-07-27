import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchSkills, fetchCategories } from '../redux/slices/skillSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiSearch, FiStar, FiFilter, FiBook, FiPlus } from 'react-icons/fi';

const Skills = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const { skills, categories, pagination, loading } = useSelector((state) => state.skill);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get('experienceLevel') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);

  // Sync state to URL and fetch
  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (selectedCategory) params.category = selectedCategory;
    if (experienceLevel) params.experienceLevel = experienceLevel;
    if (sort) params.sort = sort;
    if (page > 1) params.page = page;

    setSearchParams(params);
    dispatch(fetchSkills({ ...params, limit: 6 }));
  }, [search, selectedCategory, experienceLevel, sort, page, dispatch, setSearchParams]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const handleCategoryClick = (catSlug) => {
    setSelectedCategory(selectedCategory === catSlug ? '' : catSlug);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Header banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Browse Skills</h2>
          <p className="text-sm text-slate-400 mt-1">Discover expert instructors and topics.</p>
        </div>
        {isAuthenticated && (
          <button
            onClick={() => navigate('/skills/create')}
            className="px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-brand-500/10 transition-transform hover:scale-103"
          >
            <FiPlus /> <span>List a Skill</span>
          </button>
        )}
      </div>

      {/* Search & filters bar */}
      <div className="p-6 rounded-3xl border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 shadow-sm flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <FiSearch />
          </span>
          <input
            type="text"
            placeholder="Search topic, titles, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500"
          />
        </form>

        {/* Exp level filter */}
        <div className="w-full md:w-48">
          <select
            value={experienceLevel}
            onChange={(e) => { setExperienceLevel(e.target.value); setPage(1); }}
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 text-sm font-medium"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        {/* Sort */}
        <div className="w-full md:w-48">
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 text-sm font-medium"
          >
            <option value="newest">Newest First</option>
            <option value="rating">Top Rated</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Category selector pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 shrink-0">
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => handleCategoryClick(cat.slug)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${selectedCategory === cat.slug ? 'bg-brand-600 border-brand-600 text-white shadow-md shadow-brand-600/10' : 'border-slate-200 dark:border-dark-800 hover:border-brand-500 dark:hover:border-brand-500 text-slate-600 dark:text-slate-350'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Skills Grid */}
      {loading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {skills.length > 0 ? (
              skills.map((skill) => (
                <div
                  key={skill._id}
                  onClick={() => navigate(`/skills/${skill._id}`)}
                  className="rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between hover:scale-[1.01]"
                >
                  <div>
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
                    
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-full capitalize">
                          {skill.category ? skill.category.name : 'Skill'}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase">
                          {skill.experienceLevel}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mt-3 line-clamp-2">
                        {skill.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed">
                        {skill.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-slate-50 dark:border-dark-850 flex items-center justify-between bg-slate-50/20">
                    <div className="flex items-center space-x-2">
                      <img
                        src={skill.creator?.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + skill.creator?.username}
                        alt={skill.creator?.name}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="text-xs text-slate-650 dark:text-slate-400 font-medium">
                        {skill.creator?.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 text-yellow-500 text-sm font-semibold">
                      <FiStar className="fill-current" />
                      <span>{skill.averageRating || '0.0'}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-20 border border-dashed border-slate-200 dark:border-dark-800 rounded-3xl bg-white dark:bg-dark-900">
                <FiFilter className="w-12 h-12 text-slate-350 mx-auto mb-4" />
                <h4 className="font-bold text-slate-700 dark:text-slate-300">No skill listings found</h4>
                <p className="text-sm text-slate-400 mt-1">Try relaxing filters or changing your search terms.</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center space-x-2 pt-6">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="px-4 py-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-dark-800 text-sm font-medium text-slate-500 disabled:opacity-50 transition-colors"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                Page {page} of {pagination.pages}
              </span>
              <button
                disabled={page === pagination.pages}
                onClick={() => setPage(page + 1)}
                className="px-4 py-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-dark-800 text-sm font-medium text-slate-500 disabled:opacity-50 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Skills;
export { Skills };
