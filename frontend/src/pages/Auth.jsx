import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Briefcase, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { login, register } from '../api/auth';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'recruiter', 
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const data = await login(formData.email, formData.password);
        
        if (data.role === 'admin') navigate('/admin');
        else if (data.role === 'candidate') navigate('/candidate/dashboard');
        else navigate('/recruiter');
      } else {
        await register({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          role: formData.role
        });
        setIsLogin(true); 
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-bg-main relative overflow-hidden transition-theme">
      {}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-primary/5 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/5 blur-[120px] rounded-full"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10 mt-16"
      >
        <div className="glass p-10 rounded-[2.5rem] space-y-8 border-white/20 dark:border-white/10 shadow-premium">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-text-main">
              {isLogin ? 'Welcome to Shnoor AI' : 'Create Account'}
            </h2>
            <p className="text-text-muted">
              {isLogin ? 'Enter your details to access your account' : 'Join our AI-powered interview platform'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand-primary transition-colors" size={20} />
                    <input
                      type="text"
                      name="name"
                      placeholder="Full Name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required={!isLogin}
                      className="w-full bg-white dark:bg-white/5 border border-border-subtle rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder:text-text-muted/50"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, role: 'recruiter' })}
                      className={`flex-1 py-3.5 rounded-xl border flex items-center justify-center gap-2 transition-all font-medium ${formData.role === 'recruiter'
                        ? 'bg-brand-primary text-white border-brand-primary shadow-lg shadow-brand-primary/20'
                        : 'bg-white dark:bg-white/5 border-border-subtle text-text-muted hover:border-brand-primary/50'
                        }`}
                    >
                      <Briefcase size={18} />
                      Recruiter
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, role: 'candidate' })}
                      className={`flex-1 py-3.5 rounded-xl border flex items-center justify-center gap-2 transition-all font-medium ${formData.role === 'candidate'
                        ? 'bg-brand-primary text-white border-brand-primary shadow-lg shadow-brand-primary/20'
                        : 'bg-white dark:bg-white/5 border-border-subtle text-text-muted hover:border-brand-primary/50'
                        }`}
                    >
                      <User size={18} />
                      Candidate
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand-primary transition-colors" size={20} />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full bg-white dark:bg-white/5 border border-border-subtle rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder:text-text-muted/50"
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand-primary transition-colors" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="w-full bg-white dark:bg-white/5 border border-border-subtle rounded-2xl py-4 pl-12 pr-12 focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder:text-text-muted/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-brand-primary transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {error && (
              <p className="text-red-500 text-sm text-center font-medium bg-red-500/10 py-3 rounded-xl border border-red-500/20">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-primary hover:bg-brand-secondary disabled:opacity-50 text-white py-4.5 rounded-2xl font-bold shadow-xl shadow-brand-primary/25 flex items-center justify-center gap-2 group transition-all transform hover:-translate-y-0.5"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-text-muted">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-brand-primary font-bold hover:underline"
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
