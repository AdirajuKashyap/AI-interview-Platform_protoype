import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Settings,
  LogOut,
  Brain,
  MessageSquare,
  ShieldCheck,
  User,
  Sun,
  Moon
} from 'lucide-react';
import { logout } from '../api/auth';
import { useTheme } from '../context/ThemeContext';

const Sidebar = ({ role }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const recruiterLinks = [
    { name: 'Dashboard', path: '/recruiter', icon: <LayoutDashboard size={20} /> },
    { name: 'Interviews', path: '/recruiter/interviews', icon: <Briefcase size={20} /> },
    { name: 'Candidates', path: '/recruiter/candidates', icon: <Users size={20} /> },
  ];

  const adminLinks = [
    { name: 'Admin Overview', path: '/admin', icon: <ShieldCheck size={20} /> },
    { name: 'Manage Users', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Smart Feedback', path: '/admin/unanswered', icon: <MessageSquare size={20} /> },
  ];

  const candidateLinks = [
    { name: 'Interviews', path: '/candidate/dashboard', icon: <MessageSquare size={20} /> },
    { name: 'My Profile', path: '/candidate/profile', icon: <User size={20} /> },
  ];

  const links = role === 'admin' ? adminLinks : role === 'candidate' ? candidateLinks : recruiterLinks;

  return (
    <div className="fixed left-0 top-0 h-screen w-20 lg:w-64 bg-white dark:bg-brand-dark border-r border-border-subtle flex flex-col z-[50] transition-theme">
      {}
      <div className="p-6 flex items-center gap-3 border-b border-border-subtle">
        <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center text-white shrink-0">
          <Brain size={24} />
        </div>
        <span className="font-display font-bold text-xl hidden lg:block text-brand-primary">AI Interview</span>
      </div>

      <div className="flex-1 py-8 px-4 space-y-2 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end
            className={({ isActive }) => `
              flex items-center gap-4 py-4 px-5 rounded-[1.25rem] transition-all duration-500 group relative overflow-hidden
              ${isActive 
                ? 'bg-brand-primary text-white shadow-2xl shadow-brand-primary/40 scale-[1.03]' 
                : 'text-text-muted hover:bg-brand-primary/5 dark:hover:bg-white/5 hover:text-brand-primary'}
            `}
          >
            {({ isActive }) => (
              <>
                {}
                <div className={`absolute inset-0 bg-gradient-to-r from-brand-primary/20 to-transparent transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                
                <div className="shrink-0 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 z-10">
                  {link.icon}
                </div>
                
                <span className="font-bold hidden lg:block transition-all whitespace-nowrap tracking-wide z-10">
                  {link.name}
                </span>
                
                {}
                <div className={`absolute left-0 w-1.5 h-8 bg-brand-primary rounded-r-xl transition-all duration-500 shadow-[2px_0_10px_rgba(59,130,246,0.5)] ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-full'}`} />
                <div className={`absolute left-0 w-1.5 h-8 bg-white/20 rounded-r-xl transition-all duration-500 ${!isActive ? 'group-hover:opacity-100 group-hover:translate-x-0 opacity-0 -translate-x-full' : 'opacity-0'}`} />
                
                {}
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-brand-dark text-white text-[10px] font-black uppercase tracking-tighter rounded-lg opacity-0 group-hover:opacity-100 lg:hidden pointer-events-none transition-all duration-300 translate-x-2 group-hover:translate-x-0 shadow-2xl backdrop-blur-xl z-[60]">
                  {link.name}
                </div>
              </>
            )}
          </NavLink>
        ))}
      </div>

      {}
      <div className="p-4 border-t border-border-subtle space-y-2">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-4 py-3.5 px-4 rounded-xl text-text-muted hover:bg-white/50 dark:hover:bg-white/5 hover:text-brand-primary transition-all group relative"
        >
          <div className="shrink-0 transition-transform group-hover:rotate-12">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </div>
          <span className="font-semibold hidden lg:block">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>

          <div className="absolute left-full ml-4 px-2 py-1 bg-brand-dark text-white text-xs rounded opacity-0 group-hover:opacity-100 lg:hidden pointer-events-none transition-opacity whitespace-nowrap">
            Toggle Theme
          </div>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 py-3.5 px-4 rounded-xl text-red-500 hover:bg-rose-500/10 transition-all group relative"
        >
          <div className="shrink-0">
            <LogOut size={20} />
          </div>
          <span className="font-semibold hidden lg:block">Logout</span>

          <div className="absolute left-full ml-4 px-2 py-1 bg-brand-dark text-white text-xs rounded opacity-0 group-hover:opacity-100 lg:hidden pointer-events-none transition-opacity">
            Logout
          </div>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
