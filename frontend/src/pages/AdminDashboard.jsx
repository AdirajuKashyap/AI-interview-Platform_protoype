import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Users, Briefcase, Loader2, Trash2, UserCheck, ChevronRight, MessageSquare, HelpCircle, Send, CheckCircle } from 'lucide-react';
import { getAdminStats, getUsers, deleteRecruiter } from '../api/admin';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const AdminDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();

  
  const Overview = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const loadStats = async () => {
        try {
          const data = await getAdminStats();
          setStats(data.stats);
        } catch (err) {
          console.error("Failed to load stats", err);
        } finally {
          setLoading(false);
        }
      };
      loadStats();
    }, []);

    if (loading) return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-brand-primary" size={48} />
        <div className="text-[10px] font-black uppercase tracking-widest text-text-muted mt-4">Analyzing statistics...</div>
      </div>
    );

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Users', value: stats?.users || 0, icon: <UserCheck className="text-blue-500" />, color: 'blue' },
          { label: 'Total Recruiters', value: stats?.recruiters || 0, icon: <Briefcase className="text-purple-500" />, color: 'purple' },
          { label: 'Total Candidates', value: stats?.candidates || 0, icon: <Users className="text-emerald-500" />, color: 'emerald' },
        ].map((stat, i) => (
          <div key={i} className="glass p-8 rounded-[2rem] border-white/10 shadow-premium group hover:scale-[1.02] transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-4 rounded-2xl bg-${stat.color}-500/10 border border-${stat.color}-500/20`}>
                {stat.icon}
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">
                Live
              </span>
            </div>
            <div className="text-4xl font-black text-text-main mb-1">{stat.value}</div>
            <div className="text-xs text-text-muted font-bold uppercase tracking-widest">{stat.label}</div>
          </div>
        ))}
      </div>
    );
  };

  
  const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadUsers = async () => {
      setLoading(true);
      try {
        const data = await getUsers();
        setUsers(data);
      } catch (err) {
        console.error("Failed to load users", err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      loadUsers();
    }, []);

    const handleDeleteUser = async (id) => {
      if (!window.confirm("Are you sure? This will delete the user and all their associated data.")) return;
      try {
        await deleteRecruiter(id);
        loadUsers();
      } catch (err) {
        console.error("Failed to delete user", err);
      }
    };

    return (
      <div className="glass rounded-[2.5rem] overflow-hidden border-white/10 shadow-premium">
        <div className="p-8 border-b border-border-subtle flex items-center justify-between">
          <h2 className="text-xl font-bold">Manage Users</h2>
          <div className="text-[10px] font-black uppercase tracking-widest text-brand-primary bg-brand-primary/10 px-3 py-1.5 rounded-xl border border-brand-primary/20">
            {users.length} Registered Personas
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/50 dark:bg-white/5 text-text-muted text-[10px] uppercase font-black tracking-[0.2em]">
                <th className="px-8 py-5">User Identity</th>
                <th className="px-8 py-5">System Role</th>
                <th className="px-8 py-5 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {loading ? (
                <tr>
                  <td colSpan="3" className="py-20 text-center">
                    <Loader2 className="animate-spin text-brand-primary mx-auto" size={48} />
                    <div className="text-[10px] font-black uppercase tracking-widest text-text-muted mt-4">Synchronizing database...</div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="3" className="py-24 text-center">
                    <Users size={48} className="mx-auto mb-4 opacity-10" />
                    <p className="text-text-muted font-bold">No registered users found.</p>
                  </td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.id} className="hover:bg-brand-primary/5 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 flex items-center justify-center font-black text-brand-primary border border-border-subtle group-hover:border-brand-primary/40 transition-all">
                          {user.name?.[0] || user.email[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-text-main text-sm">{user.name || 'Anonymous'}</div>
                          <div className="text-xs text-text-muted">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-lg border uppercase tracking-wider ${user.role === 'admin' ? 'bg-purple-500/5 text-purple-500 border-purple-500/20' :
                        user.role === 'recruiter' ? 'bg-blue-500/5 text-blue-500 border-blue-500/20' :
                          'bg-emerald-500/5 text-emerald-500 border-emerald-500/20'
                        }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2.5 rounded-xl text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  
  const UnansweredQueries = () => {
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [answeringId, setAnsweringId] = useState(null);
    const [answerText, setAnswerText] = useState("");
    const [category, setCategory] = useState("general");

    const loadQueries = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${API_URL}/api/chatbot/unanswered`);
        setQueries(response.data);
      } catch (err) {
        console.error("Failed to load queries", err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      loadQueries();
    }, []);

    const handleSubmitAnswer = async (qId) => {
      if (!answerText.trim()) return;
      try {
        await axios.post(`${API_URL}/api/chatbot/add-answer`, {
          question_id: qId,
          answer: answerText,
          category: category
        });
        setAnsweringId(null);
        setAnswerText("");
        loadQueries();
        alert("Knowledge base updated successfully!");
      } catch (err) {
        console.error("Failed to submit answer", err);
        const detail = err.response?.data?.detail || err.message;
        alert(`Failed to update knowledge base: ${detail}`);
      }
    };

    const handleDeleteQuery = async (id) => {
      if (!window.confirm("Dismiss this query permanently?")) return;
      try {
        await axios.delete(`${API_URL}/api/chatbot/unanswered/${id}`);
        loadQueries();
      } catch (err) {
        console.error("Failed to delete query", err);
        alert("Failed to dismiss query.");
      }
    };

    return (
      <div className="space-y-6">
        <div className="glass rounded-[2.5rem] overflow-hidden border-white/10 shadow-premium">
          <div className="p-8 border-b border-border-subtle flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <MessageSquare className="text-brand-primary" size={24} />
              Unanswered Queries
            </h2>
            <div className="text-[10px] font-black uppercase tracking-widest text-brand-primary bg-brand-primary/10 px-3 py-1.5 rounded-xl border border-brand-primary/20">
              {queries.length} Pending Improvements
            </div>
          </div>

          <div className="p-8">
            {loading ? (
              <div className="py-20 text-center">
                <Loader2 className="animate-spin text-brand-primary mx-auto" size={48} />
                <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mt-4">Scanning feedback loop...</p>
              </div>
            ) : queries.length === 0 ? (
              <div className="py-24 text-center">
                <CheckCircle size={48} className="mx-auto mb-4 text-emerald-500 opacity-20" />
                <p className="text-text-muted font-bold italic text-lg text-main">"Your AI is currently up to date on all user inquiries."</p>
                <p className="text-xs text-text-muted mt-2 uppercase tracking-widest font-black">All systems optimized</p>
              </div>
            ) : (
              <div className="space-y-4">
                {queries.map((q) => (
                  <div key={q.id} className="glass bg-white/5 p-6 rounded-3xl border border-white/5 hover:border-brand-primary/20 transition-all space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-[10px] font-black uppercase tracking-widest text-text-muted">User Asked:</div>
                        <div className="text-lg font-bold text-text-main">"{q.question}"</div>
                        <div className="text-[10px] text-brand-primary uppercase font-bold tracking-widest bg-brand-primary/5 px-2 py-0.5 rounded inline-block">
                          Source: {q.path || '/'}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="text-[10px] text-text-muted font-black uppercase whitespace-nowrap">
                          {new Date(q.created_at).toLocaleDateString()}
                        </div>
                        <button
                          onClick={() => handleDeleteQuery(q.id)}
                          className="p-2 rounded-xl text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"
                          title="Dismiss Query"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {answeringId === q.id ? (
                      <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                        <textarea
                          placeholder="Provide the canonical answer for the AI..."
                          className="w-full bg-black/20 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-brand-primary/40 min-h-[100px] text-text-main"
                          value={answerText}
                          onChange={(e) => setAnswerText(e.target.value)}
                        />
                        <div className="flex items-center justify-between">
                          <select 
                            className="bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-primary/40 text-text-main"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                          >
                            <option value="general">General</option>
                            <option value="login">Login / Auth</option>
                            <option value="camera">Hardware / Media</option>
                            <option value="interview">Process / Rules</option>
                            <option value="network">Connection</option>
                          </select>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => setAnsweringId(null)}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-text-muted hover:text-text-main transition-colors"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={() => handleSubmitAnswer(q.id)}
                              className="bg-brand-primary text-white px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-brand-secondary transition-all shadow-lg shadow-brand-primary/20"
                            >
                              <Send size={14} /> Train AI
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAnsweringId(q.id)}
                        className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-primary hover:text-brand-secondary transition-colors"
                      >
                        <HelpCircle size={14} /> I want to help the AI answer this
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-bg-main pt-24 pb-12 px-6 lg:px-12 transition-theme">
      <div className="max-w-7xl mx-auto space-y-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary/60 bg-brand-primary/10 px-2 py-0.5 rounded">Administrator</span>
            <ChevronRight size={12} className="text-text-muted opacity-50" />
            <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">
              {location.pathname === '/admin' ? 'Overview' : 
               location.pathname === '/admin/users' ? 'Manage Users' : 'Smart Feedback'}
            </span>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h1 className="text-4xl font-black text-text-main tracking-tight flex items-center gap-4">
              <ShieldCheck className="text-brand-primary" size={40} />
              {location.pathname === '/admin' ? 'Admin Dashboard' : 
               location.pathname === '/admin/users' ? 'User Management' : 'Smart Feedback Loop'}
            </h1>
            <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 self-start">
               <button 
                 onClick={() => navigate('/admin')}
                 className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${location.pathname === '/admin' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-text-muted hover:text-text-main'}`}
               >
                 Overview
               </button>
               <button 
                 onClick={() => navigate('/admin/users')}
                 className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${location.pathname === '/admin/users' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-text-muted hover:text-text-main'}`}
               >
                 Users
               </button>
               <button 
                 onClick={() => navigate('/admin/unanswered')}
                 className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${location.pathname === '/admin/unanswered' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-text-muted hover:text-text-main'}`}
               >
                 Feedback
               </button>
            </div>
          </div>
        </div>

        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/users" element={<ManageUsers />} />
          <Route path="/unanswered" element={<UnansweredQueries />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;