import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  FiGrid, FiBookOpen, FiCalendar, FiMessageSquare, 
  FiBell, FiSettings, FiShield, FiUser, FiClock 
} from 'react-icons/fi';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const isActive = (path) => location.pathname === path;

  const baseLinkClasses = "flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm transition-all";
  const activeClasses = "bg-brand-600 text-white shadow-md shadow-brand-600/10";
  const inactiveClasses = "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-800 hover:text-brand-600 dark:hover:text-brand-400";

  // Common links
  const links = [
    { label: 'Overview', path: '/dashboard', icon: FiGrid },
    { label: 'My Bookings', path: '/bookings', icon: FiCalendar },
    { label: 'Messages', path: '/messages', icon: FiMessageSquare },
    { label: 'Notifications', path: '/notifications', icon: FiBell },
  ];

  // Role specific links
  if (user?.role === 'teacher' || user?.role === 'admin') {
    // Add Skills manager
    links.splice(1, 0, { label: 'My Skills', path: '/skills/manage', icon: FiBookOpen });
  }

  // Admin specific links
  if (user?.role === 'admin') {
    links.push({ label: 'Admin Control', path: '/admin', icon: FiShield });
  }

  // Settings at bottom
  links.push({ label: 'Settings', path: '/settings', icon: FiSettings });

  return (
    <aside className="w-full md:w-64 border-r border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 md:h-[calc(100vh-73px)] p-6 space-y-2 flex flex-row md:flex-col overflow-x-auto md:overflow-y-auto shrink-0 transition-colors">
      <div className="flex md:flex-col flex-row md:space-y-1 space-x-2 md:space-x-0 w-full">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`${baseLinkClasses} ${isActive(link.path) ? activeClasses : inactiveClasses}`}
            >
              <Icon className="w-5 h-5" />
              <span className="whitespace-nowrap">{link.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
};

export default Sidebar;
export { Sidebar };
