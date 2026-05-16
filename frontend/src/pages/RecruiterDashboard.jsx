import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  Plus,
  Users,
  Calendar,
  ChevronRight,
  Search,
  Filter,
  MoreVertical,
  ExternalLink,
  Loader2,
  X,
  Briefcase,
  BarChart3,
  Trash2,
  Mail,
  ArrowRight,
  TrendingUp,
  Link2,
  Copy
} from 'lucide-react';
import {
  getInterviews,
  createInterview,
  getStats,
  deleteInterview,
  inviteCandidate,
  getInterviewCandidates,
  getAllCandidates,
  getCandidateResults
} from '../api/interviews';
import { sendInvitation } from '../api/candidates';

const RecruiterDashboard = () => {
  const [interviews, setInterviews] = useState([]);
  const [allCandidates, setAllCandidates] = useState([]);
  const [stats, setStats] = useState({ total_interviews: 0, total_candidates: 0, average_score: 0 });
  const [loading, setLoading] = useState(true);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const location = useLocation();

  
  const [showModal, setShowModal] = useState(false);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const [newInterview, setNewInterview] = useState({
    role: '',
    difficulty: 'Medium',
    num_questions: 5
  });

  
  const [searchTerm, setSearchTerm] = useState("");
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateResults, setCandidateResults] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (location.pathname.includes('/candidates')) {
      loadAllCandidates();
    }
  }, [location.pathname]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [interviewsData, statsData] = await Promise.all([
        getInterviews(),
        getStats()
      ]);
      setInterviews(interviewsData);
      setStats(statsData);
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const loadAllCandidates = async () => {
    setCandidatesLoading(true);
    try {
      const data = await getAllCandidates();
      setAllCandidates(data);
    } catch (err) {
      console.error("Failed to load all candidates", err);
    } finally {
      setCandidatesLoading(false);
    }
  };

  const handleOpenCandidateModal = async (interview) => {
    setSelectedInterview(interview);
    setShowCandidateModal(true);
    setCandidateLoading(true);
    try {
      const data = await getInterviewCandidates(interview.id);
      setCandidates(data);
    } catch (err) {
      console.error("Failed to load candidates", err);
    } finally {
      setCandidateLoading(false);
    }
  };

  const handleInviteCandidate = async (e) => {
    e.preventDefault();
    try {
      await inviteCandidate(selectedInterview.id, inviteEmail);
      setInviteEmail('');
      setSuccessMessage("Candidate enrolled successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);

      
      const candidateData = await getInterviewCandidates(selectedInterview.id);
      setCandidates(candidateData);

      
      loadAllCandidates();
      loadDashboardData();
    } catch (err) {
      console.error("Failed to invite candidate", err);
    }
  };

  const handleSendEmail = async (candidateId) => {
    try {
      await sendInvitation(candidateId);
      
      const data = await getInterviewCandidates(selectedInterview.id);
      setCandidates(data);
    } catch (err) {
      console.error("Failed to send email", err);
    }
  };

  const handleDeleteInterview = async (id) => {
    if (!window.confirm("Are you sure you want to delete this interview? This will also remove all candidate responses.")) return;
    try {
      await deleteInterview(id);
      loadDashboardData();
    } catch (err) {
      console.error("Failed to delete interview", err);
    }
  };

  const handleCreateInterview = async (e) => {
    e.preventDefault();
    try {
      await createInterview(newInterview);
      setShowModal(false);
      loadDashboardData();
      setNewInterview({ role: '', difficulty: 'Medium', num_questions: 5 });
    } catch (err) {
      console.error("Failed to create interview", err);
    }
  };

  const handleOpenAnalytics = async (candidate) => {
    setSelectedCandidate(candidate);
    setShowAnalyticsModal(true);
    setAnalyticsLoading(true);
    try {
      const data = await getCandidateResults(candidate.id);
      setCandidateResults(data);
    } catch (err) {
      console.error("Failed to fetch candidate results", err);
      setCandidateResults([]);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  
  const Overview = () => (
    <div className="space-y-12">
      {}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Interviews', value: stats.total_interviews, icon: <Briefcase size={22} className="text-blue-500" />, trend: '+12%', color: 'blue' },
          { label: 'Active Candidates', value: stats.total_candidates, icon: <Users size={22} className="text-purple-500" />, trend: '+5%', color: 'purple' },
          { label: 'Average Score', value: stats.average_score + '%', icon: <BarChart3 size={22} className="text-emerald-500" />, trend: 'Stable', color: 'emerald' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-8 rounded-[2rem] shadow-premium border-white/10 group hover:scale-[1.02] transition-all"
          >
            <div className="flex items-center justify-between mb-6">
              <div className={`p-4 rounded-2xl bg-${stat.color}-500/10 border border-${stat.color}-500/20`}>
                {stat.icon}
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full uppercase tracking-wider">
                <TrendingUp size={12} />
                {stat.trend}
              </div>
            </div>
            <div className="text-3xl font-bold text-text-main mb-1">{stat.value}</div>
            <div className="text-sm text-text-muted font-medium uppercase tracking-widest">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {}
      <div className="grid grid-cols-1 gap-6">
        <div className="glass p-8 rounded-[2.5rem] border-white/10 shadow-premium">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold">Recent Interviews</h2>
            <Link to="/recruiter/interviews" className="text-brand-primary text-sm font-bold hover:underline flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {interviews.slice(0, 5).map(interview => (
              <div key={interview.id} className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-border-subtle flex items-center justify-between group hover:border-brand-primary/40 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform">
                    <Briefcase size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-text-main leading-tight">{interview.role}</div>
                    <div className="text-[10px] text-text-muted uppercase tracking-widest mt-0.5 font-bold">
                      {interview.difficulty} • {interview.num_questions} Questions • {interview.candidate_count || 0} Candidates
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenCandidateModal(interview)}
                  className="p-2 rounded-lg text-text-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-all"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            ))}
            {interviews.length === 0 && (
              <div className="py-12 text-center border-2 border-dashed border-border-subtle rounded-2xl">
                <p className="text-text-muted font-bold text-sm">No active interviews found.</p>
                <button onClick={() => setShowModal(true)} className="text-brand-primary font-black mt-1 text-[10px] uppercase tracking-widest hover:underline">Start New Interview</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  
  const InterviewsList = () => (
    <div className="glass rounded-[2.5rem] overflow-hidden border-white/10 shadow-premium">
      <div className="p-8 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="mb-12">
          {}
          <h2 className="text-4xl font-black">Registered Candidates</h2>
          {}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Filter roles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-white/5 border border-border-subtle rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-primary w-48 lg:w-64"
            />
          </div>
          <button className="p-2 rounded-xl border border-border-subtle hover:bg-white/5 text-text-muted transition-colors">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-white/50 dark:bg-white/5 text-text-muted text-[10px] uppercase font-bold tracking-widest">
              <th className="px-8 py-5">Job Role</th>
              <th className="px-8 py-5">Complexity</th>
              <th className="px-8 py-5">Access Token</th>
              <th className="px-8 py-5">Date Created</th>
              <th className="px-8 py-5 text-right">Settings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-8 py-24 text-center">
                  <div className="flex flex-col items-center gap-3 text-text-muted font-medium">
                    <Loader2 className="animate-spin text-brand-primary" size={40} />
                    <span className="text-sm tracking-widest uppercase">Synchronizing...</span>
                  </div>
                </td>
              </tr>
            ) : interviews.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-8 py-24 text-center">
                  <div className="flex flex-col items-center gap-4 text-text-muted">
                    <div className="w-20 h-20 rounded-3xl bg-white dark:bg-white/5 border border-border-subtle flex items-center justify-center mb-2">
                      <Briefcase size={40} />
                    </div>
                    <p className="text-lg font-bold">Workspace Empty</p>
                    <button
                      onClick={() => setShowModal(true)}
                      className="text-brand-primary font-bold hover:underline"
                    >
                      Initialize Workspace
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              interviews
                .filter(i => i.role.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((interview) => (
                  <tr key={interview.id} className="hover:bg-brand-primary/5 transition-colors group">
                    <td className="px-8 py-7">
                      <div className="font-black text-text-main group-hover:text-brand-primary transition-colors text-base">{interview.role}</div>
                      <div className="text-[10px] font-bold text-text-muted uppercase tracking-tighter mt-1">
                        {interview.num_questions} Questions • {interview.candidate_count || 0} Candidates
                      </div>
                    </td>
                    <td className="px-8 py-7">
                      <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg border uppercase tracking-wider ${interview.difficulty === 'Easy' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' :
                        interview.difficulty === 'Hard' ? 'bg-rose-500/5 text-rose-500 border-rose-500/20' :
                          'bg-amber-500/5 text-amber-500 border-amber-500/20'
                        }`}>
                        {interview.difficulty}
                      </span>
                    </td>
                    <td className="px-8 py-7">
                      <div className="flex items-center gap-2 group/token">
                        <code className="text-xs bg-white dark:bg-white/5 px-3 py-1.5 rounded-xl border border-border-subtle font-mono text-brand-primary/80 group-hover/token:text-brand-primary transition-colors">
                          {interview.token}
                        </code>
                      </div>
                    </td>
                    <td className="px-8 py-7 text-sm font-medium text-text-muted">
                      {new Date(interview.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-8 py-7 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => {
                            const link = `${window.location.origin}/interview/${interview.token}`;
                            navigator.clipboard.writeText(link);
                            alert('Interview link copied to clipboard!');
                          }}
                          className="p-2.5 rounded-xl text-text-muted hover:text-emerald-500 hover:bg-emerald-500/10 transition-all border border-transparent hover:border-emerald-500/20"
                          title="Copy Interview Link"
                        >
                          <Link2 size={20} />
                        </button>
                        <button
                          onClick={() => handleOpenCandidateModal(interview)}
                          className="p-2.5 rounded-xl text-text-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-all border border-transparent hover:border-brand-primary/20"
                          title="Manage Candidates"
                        >
                          <Mail size={20} />
                        </button>
                        <button
                          onClick={() => handleDeleteInterview(interview.id)}
                          className="p-2.5 rounded-xl text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
                          title="Archive Campaign"
                        >
                          <Trash2 size={20} />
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

  return (
    <div className="min-h-screen bg-bg-main pt-24 pb-12 px-6 lg:px-12 transition-theme">
      {}
      <div className="max-w-7xl mx-auto mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary/60 bg-brand-primary/10 px-2 py-0.5 rounded">Recruiter</span>
            <ChevronRight size={12} className="text-text-muted opacity-50" />
            <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">
              {location.pathname === '/recruiter' ? 'Overview' :
                location.pathname.includes('/interviews') ? 'Interviews' : 'Candidates'}
            </span>
          </div>
          <h1 className="text-4xl font-black text-text-main tracking-tight">
            {location.pathname === '/recruiter' ? 'Recruiter Dashboard' :
              location.pathname.includes('/interviews') ? 'My Interviews' : 'Candidate Details'}
          </h1>
        </div>

        {location.pathname !== '/recruiter' && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-brand-primary hover:bg-brand-secondary text-white px-8 py-4 rounded-2xl font-bold shadow-2xl shadow-brand-primary/30 flex items-center gap-2 transition-all active:scale-95"
          >
            <Plus size={20} />
            Create Interview
          </button>
        )}
      </div>

      <div className="max-w-7xl mx-auto">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/interviews" element={<InterviewsList />} />
          <Route path="/candidates" element={
            <div className="glass rounded-[2.5rem] overflow-hidden border-white/10 shadow-premium">
              <div className="p-8 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">Candidates</h2>
                  <p className="text-xs text-text-muted mt-1">Found {allCandidates.length} candidates across all roles</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="text"
                      placeholder="Search candidates..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-white dark:bg-white/5 border border-border-subtle rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-primary w-48 lg:w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/50 dark:bg-white/5 text-text-muted text-[10px] uppercase font-bold tracking-widest">
                      <th className="px-8 py-5">Candidate</th>
                      <th className="px-8 py-5">Applied Role</th>
                      <th className="px-8 py-5">Current Status</th>
                      <th className="px-8 py-5">AI Score</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {candidatesLoading ? (
                      <tr>
                        <td colSpan="5" className="px-8 py-24 text-center">
                          <Loader2 className="animate-spin text-brand-primary mx-auto mb-4" size={40} />
                          <span className="text-xs font-black uppercase tracking-widest text-text-muted">Fetching Network...</span>
                        </td>
                      </tr>
                    ) : allCandidates.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-8 py-24 text-center">
                          <div className="flex flex-col items-center gap-4 text-text-muted">
                            <Users size={48} className="opacity-20" />
                            <p className="text-lg font-bold">No candidates found in your network.</p>
                            <Link to="/recruiter/interviews" className="text-brand-primary font-bold hover:underline">Start an interview to find talent</Link>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      allCandidates
                        .filter(c =>
                          c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.interview_role?.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map((candidate) => (
                          <tr key={candidate.id} className="hover:bg-brand-primary/5 transition-colors group">
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary font-black uppercase">
                                  {candidate.name?.[0] || candidate.email[0]}
                                </div>
                                <div>
                                  <div className="font-bold text-text-main text-sm">{candidate.name || 'Anonymous'}</div>
                                  <div className="text-xs text-text-muted">{candidate.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <div className="text-sm font-bold text-text-main">{candidate.interview_role}</div>
                              <div className="text-[9px] text-text-muted uppercase tracking-tighter">via Interview</div>
                            </td>
                            <td className="px-8 py-6">
                              <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg border uppercase tracking-wider ${candidate.status === 'Completed' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' :
                                candidate.status === 'In Progress' ? 'bg-blue-500/5 text-blue-500 border-blue-500/20' :
                                  'bg-amber-500/5 text-amber-500 border-amber-500/20'
                                }`}>
                                {candidate.status}
                              </span>
                            </td>
                            <td className="px-8 py-6">
                              {candidate.score !== null ? (
                                <div className="flex items-center gap-2">
                                  <div className="text-sm font-black text-text-main">{candidate.score}%</div>
                                  <div className="w-12 h-1.5 bg-border-subtle rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-primary" style={{ width: `${candidate.score}%` }} />
                                  </div>
                                </div>
                              ) : (
                                <span className="text-xs text-text-muted font-bold italic">N/A</span>
                              )}
                            </td>
                            <td className="px-8 py-6 text-right">
                              <button
                                onClick={() => handleOpenAnalytics(candidate)}
                                className="p-2 rounded-xl border border-border-subtle text-text-muted hover:text-brand-primary hover:border-brand-primary/40 transition-all"
                              >
                                <ExternalLink size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          } />
        </Routes>
      </div>

      {}
      <AnimatePresence>
        {showCandidateModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCandidateModal(false)}
              className="absolute inset-0 bg-brand-dark/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-4xl glass p-12 rounded-[3rem] border-white/20 shadow-2xl flex flex-col max-h-[90vh]"
            >
              <button
                onClick={() => setShowCandidateModal(false)}
                className="absolute top-8 right-8 p-2 rounded-full hover:bg-white/10 text-text-muted transition-colors"
                aria-label="Close"
              >
                <X size={24} />
              </button>

              <div className="mb-10">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-primary mb-2">Internal Management</div>
                <h2 className="text-3xl font-black mb-2">Interview</h2>
                <div className="flex items-center gap-4 text-text-muted font-bold text-sm">
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} />
                    {selectedInterview?.role}
                  </div>
                  <div className="flex items-center gap-2 px-2 py-0.5 bg-brand-primary/10 rounded text-brand-primary text-[10px] font-mono tracking-tighter">
                    Token: {selectedInterview?.token}
                  </div>
                </div>
              </div>

              {}
              <div className="bg-white/50 dark:bg-white/10 p-8 rounded-[2rem] border border-border-subtle mb-10 shadow-inner">
                <form onSubmit={handleInviteCandidate} className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-primary/50" size={20} />
                    <input
                      type="email"
                      placeholder="Enter candidate email address..."
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full bg-white dark:bg-white/10 border-2 border-transparent focus:border-brand-primary/40 rounded-2xl py-4.5 pl-14 pr-4 transition-all focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-brand-primary hover:bg-brand-secondary text-white px-10 py-4.5 rounded-2xl font-black transition-all active:scale-95 shadow-xl shadow-brand-primary/20"
                  >
                    Enroll Candidate
                  </button>
                </form>
                {successMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 flex items-center gap-2 text-emerald-500 font-bold text-xs bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20"
                  >
                    <BarChart3 size={14} />
                    {successMessage}
                  </motion.div>
                )}
              </div>

              {}
              <div className="flex-1 overflow-y-auto space-y-4 pr-3 custom-scrollbar">
                {candidateLoading ? (
                  <div className="py-20 text-center text-text-muted">
                    <Loader2 className="animate-spin mx-auto mb-4 text-brand-primary" size={48} />
                    <div className="text-xs font-black uppercase tracking-widest">Hydrating data...</div>
                  </div>
                ) : candidates.length === 0 ? (
                  <div className="py-20 text-center text-text-muted border-4 border-dashed border-border-subtle rounded-[2.5rem] bg-white/5">
                    <Users size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold text-lg">No candidates enrolled yet.</p>
                    <p className="text-xs uppercase tracking-widest mt-1">Start by adding an email above</p>
                  </div>
                ) : (
                  candidates.map(candidate => (
                    <motion.div
                      layout
                      key={candidate.id}
                      className="p-5 rounded-[1.75rem] bg-white dark:bg-white/5 border border-border-subtle flex items-center justify-between group hover:border-brand-primary/40 transition-all"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary text-xl font-black border border-brand-primary/20">
                          {candidate.name?.[0] || candidate.email[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-black text-text-main text-lg leading-tight">{candidate.name || 'Anonymous'}</div>
                          <div className="text-xs font-medium text-text-muted group-hover:text-brand-primary transition-colors">{candidate.email}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-10">
                        <div className="text-right hidden sm:block">
                          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted mb-1.5 opacity-50">Current Status</div>
                          <div className={`text-xs font-black uppercase tracking-widest ${candidate.status === 'Completed' ? 'text-emerald-500' :
                            candidate.status === 'In Progress' ? 'text-blue-500' : 'text-amber-500'
                            }`}>
                            {candidate.status}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {candidate.status === 'Yet to Send' && (
                            <button
                              onClick={() => handleSendEmail(candidate.id)}
                              className="bg-brand-primary text-white text-[10px] px-6 py-3 rounded-xl font-black uppercase tracking-widest hover:bg-brand-secondary transition-all shadow-lg shadow-brand-primary/20 active:scale-95"
                            >
                              Send Mail
                            </button>
                          )}
                          {candidate.status === 'Completed' && (
                            <button
                              onClick={() => handleOpenAnalytics(candidate)}
                              className="bg-emerald-500 text-white text-[10px] px-6 py-3 rounded-xl font-black uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
                            >
                              Analytics
                              <ExternalLink size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-brand-dark/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-lg glass p-12 rounded-[3rem] border-white/20 shadow-2xl"
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-8 right-8 p-2 rounded-full hover:bg-white/10 text-text-muted transition-colors text-2xl"
              >
                <X size={24} />
              </button>

              <div className="mb-10">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-primary mb-2">Interview Setup</div>
                <h2 className="text-3xl font-black">Configure Interview</h2>
                <p className="text-text-muted text-sm mt-2 font-medium">Define the persona and technical depth for your AI interview.</p>
              </div>

              <form onSubmit={handleCreateInterview} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-xs font-black uppercase tracking-widest text-text-main ml-1">Target Job Role</label>
                  <div className="relative group">
                    <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand-primary transition-colors" size={20} />
                    <input
                      type="text"
                      placeholder="e.g. Staff Backend Architect"
                      required
                      value={newInterview.role}
                      onChange={(e) => setNewInterview({ ...newInterview, role: e.target.value })}
                      className="w-full bg-white dark:bg-white/10 border-2 border-transparent focus:border-brand-primary/40 rounded-2xl py-5 pl-14 pr-4 transition-all focus:outline-none placeholder:text-text-muted/40 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-text-main ml-1">Complexity</label>
                    <div className="relative">
                      <select
                        value={newInterview.difficulty}
                        onChange={(e) => setNewInterview({ ...newInterview, difficulty: e.target.value })}
                        className="w-full bg-white dark:bg-white/10 border-2 border-transparent focus:border-brand-primary/40 rounded-2xl py-5 px-6 transition-all appearance-none font-bold focus:outline-none"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                      <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none text-text-muted" size={18} />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-text-main ml-1">Depth (Questions)</label>
                    <input
                      type="number"
                      min="1"
                      max="15"
                      required
                      value={newInterview.num_questions || 5}
                      onChange={(e) => setNewInterview({ ...newInterview, num_questions: parseInt(e.target.value) || 5 })}
                      className="w-full bg-white dark:bg-white/10 border-2 border-transparent focus:border-brand-primary/40 rounded-2xl py-5 px-6 transition-all focus:outline-none font-bold"
                    />
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] border-2 border-border-subtle hover:bg-white/10 transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-brand-primary hover:bg-brand-secondary text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-brand-primary/30 transition-all active:scale-95"
                  >
                    Launch
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAnalyticsModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAnalyticsModal(false)}
              className="absolute inset-0 bg-brand-dark/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="relative w-full max-w-5xl glass p-12 rounded-[3.5rem] border-white/20 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
            >
              <button
                onClick={() => setShowAnalyticsModal(false)}
                className="absolute top-8 right-8 p-3 rounded-full hover:bg-white/10 text-text-muted transition-colors"
              >
                <X size={24} />
              </button>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-[2rem] bg-brand-primary/10 flex items-center justify-center text-brand-primary text-3xl font-black border-2 border-brand-primary/20">
                    {selectedCandidate?.name?.[0] || selectedCandidate?.email[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-primary mb-1">Detailed AI Assessment</div>
                    <h2 className="text-4xl font-black">{selectedCandidate?.name || 'Anonymous candidate'}</h2>
                    <p className="text-text-muted text-sm font-medium">{selectedCandidate?.email} • {selectedCandidate?.interview_role}</p>
                  </div>
                </div>
                <div className="bg-white/5 p-6 rounded-3xl border border-white/10 text-center min-w-[140px]">
                  <div className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-1">Composite Score</div>
                  <div className="text-3xl font-black text-brand-primary">{selectedCandidate?.score || 0}%</div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar space-y-8">
                {analyticsLoading ? (
                  <div className="py-24 text-center">
                    <Loader2 className="animate-spin text-brand-primary mx-auto mb-4" size={48} />
                    <p className="text-xs font-black uppercase tracking-widest text-text-muted">Analyzing Assessment Data...</p>
                  </div>
                ) : (
                  candidateResults.map((res, i) => (
                    <div key={i} className="p-8 rounded-[2rem] bg-white dark:bg-white/5 border border-border-subtle group hover:border-brand-primary/20 transition-all">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center text-brand-primary text-xs font-black">
                            Q{i + 1}
                          </div>
                          <h4 className="font-bold text-lg text-text-main">{res.question}</h4>
                        </div>
                        <div className="text-sm font-black text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-lg">
                          {res.score}/10
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          <div className="text-[10px] font-black uppercase tracking-widest text-text-muted opacity-60 flex items-center gap-2">
                            <TrendingUp size={12} />
                            AI Verdict
                          </div>
                          <p className="text-sm font-medium text-text-main leading-relaxed italic bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                            "{res.feedback}"
                          </p>
                        </div>
                        <div className="space-y-4">
                          <div className="text-[10px] font-black uppercase tracking-widest text-text-muted opacity-60 flex items-center gap-2">
                            <Calendar size={12} />
                            Candidate Transcript
                          </div>
                          <p className="text-xs font-medium text-text-muted leading-relaxed line-clamp-4 group-hover:line-clamp-none transition-all">
                            {res.transcript}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RecruiterDashboard;
