import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setIsMobile, setSidebarOpen } from '../../redux/slices/uiSlice';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import Header from './Header';

const MainLayout = () => {
  const dispatch = useDispatch();
  const { sidebarOpen, isMobile } = useSelector((state) => state.ui);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      dispatch(setIsMobile(mobile));
      if (mobile) {
        dispatch(setSidebarOpen(false));
      } else {
        dispatch(setSidebarOpen(true));
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, [dispatch]);

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50 dark:bg-dark-300">
      {/* Sidebar - Desktop */}
      {!isMobile && (
        <Sidebar className={`
          flex-shrink-0 transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'w-72' : 'w-20'}
        `} />
      )}

      {/* Sidebar - Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => dispatch(setSidebarOpen(false))}
          />
          <Sidebar className="fixed left-0 top-0 h-full w-72 z-50" />
        </>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>

        {/* Mobile Navigation */}
        {isMobile && <MobileNav />}
      </div>
    </div>
  );
};

export default MainLayout;
