import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  CheckCircle2,
  Star,
  Clock,
  ExternalLink,
  AlertCircle,
  Brain,
  Loader2,
  User as UserIcon,
  Mail,
  ShieldCheck,
  Calendar,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMyInvitations } from '../api/candidates';
import { getMe } from '../api/auth';
import { Link, Routes, Route, useLocation } from 'react-router-dom';

const CandidateDashboard = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({ name: 'Candidate', email: '', joined: 'New Member' });
  const location = useLocation();

  useEffect(() => {
    fetchInvitations();
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const userData = await getMe();
      setUser({
        ...userData,
        joined: 'April 2026'
      });
    } catch (err) {
      console.error("Failed to fetch profile", err);
    }
  };

  const fetchInvitations = async () => {
    setLoading(true);
    try {
      const data = await getMyInvitations();
      setInvitations(data);
    } catch (err) {
      console.error("Failed to fetch invitations", err);
    } finally {
      setLoading(false);
    }
  };

  const getStats = () => {
    return [
      { label: 'Total Interviews', value: invitations.length, icon: <MessageSquare className="text-blue-500" /> },
      { label: 'Completed', value: invitations.filter(i => i.status === 'Completed').length, icon: <CheckCircle2 className="text-emerald-500" /> },
      {
        label: 'Avg. Score', value: invitations.some(i => i.score)
          ? Math.round(invitations.reduce((acc, curr) => acc + (curr.score || 0), 0) / invitations.filter(i => i.score).length) + '%'
          : 'N/A',
        icon: <Star className="text-amber-500" />
      },
    ];
  };

  const ProfileView = () => (
    <div className="space-y-8 max-w-4xl">
      <div className="bg-white dark:bg-white/5 p-8 rounded-3xl border border-border-subtle flex flex-col md:flex-row items-center gap-8 shadow-premium glass">
        <div className="w-24 h-24 rounded-[2rem] bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary text-3xl font-black">
          {user.name?.[0] || 'C'}
        </div>
        <div className="text-center md:text-left">
          <div className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-primary mb-1">Personal Identity</div>
          <h2 className="text-3xl font-black text-text-main">{user.name}</h2>
          <p className="text-text-muted font-bold">{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-8 rounded-[2.5rem] border-white/10 shadow-premium space-y-4">
          <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
            <ShieldCheck size={18} className="text-brand-primary" />
            Security Box
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-muted font-bold uppercase tracking-widest text-[10px]">Access Status</span>
              <span className="text-emerald-500 font-bold">Verified</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-muted font-bold uppercase tracking-widest text-[10px]">Member Since</span>
              <span className="text-text-main font-bold">{user.joined}</span>
            </div>
          </div>
        </div>

        <div className="glass p-8 rounded-[2.5rem] border-white/10 shadow-premium space-y-4">
          <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
            <Award size={18} className="text-brand-primary" />
            Progress metrics
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-muted font-bold uppercase tracking-widest text-[10px]">Skill Profile</span>
              <span className="text-brand-primary font-bold">
                {invitations.length > 0 ? 'Active Talent' : 'Beginner'}
              </span>
            </div>
            <p className="text-[11px] text-text-muted font-medium leading-relaxed">
              Complete your active interviews to update your global score and receive more invitations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const DashboardHome = () => (
    <>
      {}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {getStats().map((stat, i) => (
          <div key={i} className="glass p-8 rounded-[2.25rem] border-white/10 shadow-premium flex items-center gap-6 group hover:scale-[1.02] transition-all">
            <div className="p-4.5 rounded-2xl bg-white dark:bg-white/5 border border-border-subtle shrink-0 group-hover:bg-brand-primary/10 group-hover:text-brand-primary transition-colors">
              {stat.icon}
            </div>
            <div>
              <div className="text-3xl font-black text-text-main leading-tight">{stat.value}</div>
              <div className="text-[10px] text-text-muted font-black uppercase tracking-widest">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {}
      <div className="space-y-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-text-main uppercase tracking-tight">Active Invitations</h2>
          <button
            onClick={fetchInvitations}
            className="px-5 py-2.5 bg-brand-primary/10 text-brand-primary rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-primary hover:text-white transition-all shadow-inner"
          >
            Sync Data
          </button>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="py-24 text-center text-text-muted glass rounded-[3rem] border-white/10">
              <Loader2 className="animate-spin text-brand-primary mx-auto mb-6" size={48} />
              <p className="text-xs font-black uppercase tracking-widest opacity-60">Synchronizing your interviews...</p>
            </div>
          ) : invitations.length === 0 ? (
            <div className="py-20 px-10 border-4 border-dashed border-border-subtle rounded-[3.5rem] text-center space-y-4 bg-white/20 dark:bg-transparent">
              <AlertCircle className="mx-auto text-text-muted opacity-20" size={48} />
              <p className="text-text-muted text-sm font-bold uppercase tracking-widest max-w-xs mx-auto">
                No active interview invitations found.
              </p>
            </div>
          ) : (
            invitations.map((invite) => (
              <motion.div
                key={invite.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-8 rounded-[2.5rem] border border-border-subtle bg-white dark:bg-white/5 hover:border-brand-primary hover:bg-brand-primary/[0.02] transition-all flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-premium group"
              >
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-brand-primary/10 flex items-center justify-center text-brand-primary border-2 border-brand-primary/20 group-hover:scale-110 transition-transform">
                    <Clock size={32} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-xl font-black text-text-main leading-none">{invite.role}</h3>
                      <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-lg border ${invite.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                        invite.status === 'Sent' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                          'bg-blue-500/10 text-blue-500 border-blue-500/20'
                        }`}>
                        {invite.status === 'Sent' ? 'Awaiting Launch' : invite.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{invite.company} • Joined {new Date(invite.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  {invite.score && (
                    <div className="text-right hidden sm:block">
                      <div className="text-[9px] font-black text-text-muted uppercase tracking-[0.2em] mb-1.5 opacity-50">AI Score</div>
                      <div className="text-xl font-black text-brand-primary">{invite.score}%</div>
                    </div>
                  )}
                  {invite.status !== 'Completed' ? (
                    <Link
                      to={`/interview/${invite.token}?inviteToken=${invite.invitation_token}`}
                      className="bg-brand-primary hover:bg-brand-secondary text-white px-10 py-5 rounded-[1.75rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-brand-primary/40 flex items-center gap-3 transition-all active:scale-95 group-hover:-translate-y-1"
                    >
                      Launch Interview
                      <ExternalLink size={14} />
                    </Link>
                  ) : (
                    <div className="bg-white/10 text-text-muted px-10 py-5 rounded-[1.75rem] font-black text-xs uppercase tracking-widest border border-border-subtle cursor-default">
                      Assessment Finished
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-bg-main pt-24 pb-12 px-6 lg:px-12 transition-theme">
      <div className="max-w-7xl mx-auto space-y-10">

        {}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border-subtle">
          <div>
            <h1 className="text-3xl font-black text-text-main tracking-tight uppercase">
              {location.pathname.includes('/profile') ? 'Personal ID' : 'My Interviews'}
            </h1>
          </div>
        </div>

        <div className="space-y-10">
          <Routes>
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="profile" element={<ProfileView />} />
            <Route path="*" element={<DashboardHome />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
