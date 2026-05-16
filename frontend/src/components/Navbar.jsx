import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, LogIn, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 glass m-4 rounded-2xl flex items-center justify-between transition-theme">
      <Link to="/" className="flex items-center gap-2">
        <Bot className="text-brand-primary w-8 h-8" />
        <span className="text-xl font-bold bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
          AI Interview
        </span>
      </Link>
      
      <div className="hidden md:flex items-center gap-8">
        {}
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-white/10 transition-colors text-text-muted hover:text-brand-primary"
          title="Toggle Theme"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        <Link 
          to="/auth" 
          className="flex items-center gap-2 px-4 py-2 text-text-muted hover:text-brand-primary transition-colors"
        >
          <LogIn size={18} />
          <span>Login</span>
        </Link>
        <Link 
          to="/auth" 
          className="bg-brand-primary hover:bg-brand-secondary text-white px-6 py-2 rounded-xl font-medium transition-all shadow-lg shadow-brand-primary/20"
        >
          Get Started
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
