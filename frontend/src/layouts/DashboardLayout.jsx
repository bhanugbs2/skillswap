import { Outlet } from 'react-router-dom';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';

const DashboardLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-dark-950 transition-colors">
      {/* Top Fixed Header */}
      <Header />

      {/* Main Drawer Shell */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Role aware Sidebar */}
        <Sidebar />

        {/* Content Box */}
        <main className="flex-grow p-6 md:p-8 overflow-y-auto w-full max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
export { DashboardLayout };
