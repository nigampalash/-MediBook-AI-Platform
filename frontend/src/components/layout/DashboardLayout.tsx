import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import axios from 'axios';
import {
  LayoutDashboard,
  Calendar,
  UserRound,
  FileHeart,
  FileText,
  CreditCard,
  MessageSquare,
  Settings as SettingsIcon,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Bell,
  Stethoscope,
  ChevronRight,
  TrendingUp,
  Activity
} from 'lucide-react';

interface NotificationType {
  _id: string;
  message: string;
  type: 'appointment' | 'payment' | 'medicine' | 'system';
  read: boolean;
  createdAt: string;
}

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, offlineMode } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get('/api/notifications');
        setNotifications(res.data);
      } catch (err) {
        console.warn('API error fetching notifications, loading mock data.');
        // Fallback mock notifications
        setNotifications([
          {
            _id: 'notif-001',
            message: 'Your video consultation with Dr. Sarah Jenkins is confirmed for Monday, July 6th at 10:00 AM.',
            type: 'appointment',
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            _id: 'notif-002',
            message: 'Invoice of $150 was successfully paid via Stripe.',
            type: 'payment',
            read: true,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    };

    if (user) {
      fetchNotifications();
      // Poll notifications every 30s
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
    return;
  }, [user]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => (n._id === id ? { ...n, read: true } : n)));
    } catch (err) {
      // Local fallback
      setNotifications(prev => prev.map(n => (n._id === id ? { ...n, read: true } : n)));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['patient', 'doctor', 'hospital', 'admin'] },
    { name: 'Appointments', path: '/appointments', icon: Calendar, roles: ['patient', 'doctor', 'hospital', 'admin'] },
    { name: 'Doctors', path: '/doctors', icon: Stethoscope, roles: ['patient', 'doctor', 'hospital', 'admin'] },
    { name: 'Patients', path: '/patients', icon: UserRound, roles: ['doctor', 'hospital', 'admin'] },
    { name: 'Medical Reports', path: '/reports', icon: FileHeart, roles: ['patient', 'doctor', 'hospital', 'admin'] },
    { name: 'Prescriptions', path: '/prescriptions', icon: FileText, roles: ['patient', 'doctor', 'hospital', 'admin'] },
    { name: 'Billing', path: '/billing', icon: CreditCard, roles: ['patient', 'admin'] },
    { name: 'Messages', path: '/messages', icon: MessageSquare, roles: ['patient', 'doctor', 'hospital', 'admin'] },
    { name: 'Analytics', path: '/analytics', icon: TrendingUp, roles: ['doctor', 'admin'] },
    { name: 'Settings', path: '/settings', icon: SettingsIcon, roles: ['patient', 'doctor', 'hospital', 'admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => user && item.roles.includes(user.role));

  const getPageTitle = () => {
    const matched = menuItems.find(item => item.path === location.pathname);
    return matched ? matched.name : 'MediBook AI';
  };

  return (
    <div className="min-h-screen flex bg-background-light dark:bg-background-dark font-sans relative overflow-hidden">
      {/* Dynamic Background Glow Orbs */}
      <div className="glow-orb bg-primary w-[300px] h-[300px] top-[10%] left-[-5%]"></div>
      <div className="glow-orb bg-accent w-[250px] h-[250px] bottom-[20%] right-[-5%]"></div>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 glass-panel flex flex-col justify-between p-4 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
            <Link to="/" className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-primary to-accent text-white shadow-md">
                <Activity size={22} className="animate-pulse" />
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                MediBook AI
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 space-y-1">
            {filteredMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-primary text-white shadow-lg shadow-primary/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary transition-colors'} />
                    <span className="font-medium text-sm">{item.name}</span>
                  </div>
                  <ChevronRight size={14} className={`opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? 'text-white/70' : 'text-slate-400'}`} />
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {user && (
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold shadow">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate text-slate-800 dark:text-slate-200">{user.name}</p>
                <p className="text-xs truncate text-slate-400 dark:text-slate-500 capitalize">{user.role}</p>
              </div>
            </div>
          )}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all font-medium text-sm"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between p-4 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <h1 className="font-display font-extrabold text-xl md:text-2xl text-slate-800 dark:text-slate-100 tracking-tight">
              {getPageTitle()}
            </h1>
            {offlineMode && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-semibold border border-amber-500/20">
                Simulation Mode
              </span>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
              title="Toggle Theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm relative"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold border-2 border-white dark:border-slate-800">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown panel */}
              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 glass-panel rounded-2xl shadow-xl z-50 overflow-hidden border border-slate-200 dark:border-slate-800">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
                      <span className="font-semibold text-sm">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
                          {unreadCount} New
                        </span>
                      )}
                    </div>

                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <p className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">No new notifications</p>
                      ) : (
                        notifications.map(notif => (
                          <div
                            key={notif._id}
                            onClick={() => {
                              handleMarkAsRead(notif._id);
                              setNotifOpen(false);
                            }}
                            className={`p-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer ${
                              !notif.read ? 'bg-primary/5 dark:bg-primary/5' : ''
                            }`}
                          >
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                              {notif.message}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(notif.createdAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Inner Router Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 z-10 relative">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
