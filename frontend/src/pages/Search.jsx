import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiSearch, FiStar, FiUser, FiBook } from 'react-icons/fi';

const Search = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState('skills'); // skills, tutors
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      if (searchType === 'skills') {
        const res = await api.get(`/skills?search=${encodeURIComponent(query)}`);
        setResults(res.data.skills);
      } else {
        // Tutors: fetch skills and extract unique instructors
        const res = await api.get(`/skills?search=${encodeURIComponent(query)}`);
        const skillsList = res.data.skills;
        const instructorsMap = new Map();
        skillsList.forEach(s => {
          if (s.creator) {
            instructorsMap.set(s.creator._id, s.creator);
          }
        });
        setResults(Array.from(instructorsMap.values()));
      }
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      handleSearch();
    }
  }, [searchType]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Global Search</h2>
        <p className="text-sm text-slate-400 mt-1">Find classes, topics, or expert tutors in our network.</p>
      </div>

      {/* Toggle search type */}
      <div className="flex space-x-2">
        <button
          onClick={() => { setSearchType('skills'); setResults([]); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${searchType === 'skills' ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-200 dark:border-dark-800 text-slate-500'}`}
        >
          Search Skills
        </button>
        <button
          onClick={() => { setSearchType('tutors'); setResults([]); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${searchType === 'tutors' ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-200 dark:border-dark-800 text-slate-500'}`}
        >
          Search Tutors
        </button>
      </div>

      {/* Input bar */}
      <form onSubmit={handleSearch} className="relative w-full max-w-2xl">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
          <FiSearch />
        </span>
        <input
          type="text"
          placeholder={`Enter keywords for ${searchType}...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 text-sm shadow-sm"
        />
      </form>

      {/* Results grid */}
      {loading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {results.length > 0 ? (
            results.map((item) => {
              if (searchType === 'skills') {
                return (
                  <div
                    key={item._id}
                    onClick={() => navigate(`/skills/${item._id}`)}
                    className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm hover:shadow-md cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 line-clamp-2">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{item.description}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-50 dark:border-dark-850 pt-4 mt-6">
                      <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">@{item.creator?.username}</span>
                      <div className="flex items-center text-yellow-500 text-xs gap-0.5">
                        <FiStar className="fill-current" /> <span>{item.averageRating || '0.0'}</span>
                      </div>
                    </div>
                  </div>
                );
              } else {
                return (
                  <div
                    key={item._id}
                    onClick={() => navigate(`/profile/${item.username}`)}
                    className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm hover:shadow-md cursor-pointer flex flex-col items-center text-center"
                  >
                    <img
                      src={item.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + item.username}
                      alt={item.name}
                      className="w-12 h-12 rounded-full object-cover mb-3"
                    />
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-250">{item.name}</h4>
                    <p className="text-xs text-slate-400">@{item.username}</p>
                    <div className="flex items-center text-yellow-500 text-xs gap-0.5 mt-2 font-semibold">
                      <FiStar className="fill-current" /> <span>{item.averageRating || '0.0'}</span>
                    </div>
                  </div>
                );
              }
            })
          ) : (
            query.trim() && (
              <div className="col-span-3 text-center py-12 text-slate-400 text-xs">
                No matching results found.
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
export { Search };
