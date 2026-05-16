import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  User, 
  Mail, 
  Briefcase, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  FileText,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { verifyInvitation, registerCandidate } from '../api/candidates';

const InterviewRegistration = () => {
    const { token } = useParams();
    const [searchParams] = useSearchParams();
    const inviteToken = searchParams.get('inviteToken');
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [interviewInfo, setInterviewInfo] = useState(null);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
    });
    const [resumeFile, setResumeFile] = useState(null);

    useEffect(() => {
        if (inviteToken) {
            fetchInviteInfo();
        } else {
            
            setLoading(false);
        }
    }, [inviteToken]);

    const fetchInviteInfo = async () => {
        try {
            const data = await verifyInvitation(inviteToken);
            setInterviewInfo(data);
            setFormData(prev => ({ ...prev, email: data.email }));
        } catch (err) {
            setError('Invalid or expired invitation link.');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setResumeFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!resumeFile) {
            setError('Please upload your resume to continue.');
            return;
        }

        setSubmitting(true);
        setError('');

        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('interview_token', token);
        if (inviteToken) data.append('invitation_token', inviteToken);
        data.append('resume', resumeFile);

        try {
            const result = await registerCandidate(data);
            
            
            navigate(`/interview/${token}/session`, { 
                state: { 
                    candidateId: result.candidate_id, 
                    questions: result.questions,
                    candidateName: formData.name 
                } 
            });
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to register. Please check your details.');
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-main flex items-center justify-center">
                <div className="text-center space-y-4">
                    <Loader2 className="animate-spin text-brand-primary mx-auto" size={48} />
                    <p className="text-text-muted font-medium">Verifying invitation...</p>
                </div>
            </div>
        );
    }

    if (error && !interviewInfo) {
        return (
            <div className="min-h-screen bg-bg-main flex items-center justify-center px-6">
                <div className="glass p-12 rounded-[3.5rem] max-w-lg text-center space-y-6 border-red-500/20">
                    <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center text-rose-500 mx-auto">
                        <AlertCircle size={40} />
                    </div>
                    <h1 className="text-3xl font-bold">Access Denied</h1>
                    <p className="text-text-muted leading-relaxed">
                        {error}
                    </p>
                    <button 
                        onClick={() => navigate('/')}
                        className="bg-brand-primary text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-brand-primary/20"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-main py-20 px-6 lg:px-12 transition-theme">
            <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-16 items-start">
                
                {}
                <div className="lg:w-1/2 space-y-10">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold uppercase tracking-widest">
                            <ShieldCheck size={14} />
                            Verified Invitation
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black leading-tight text-text-main">
                            Ready for your <br />
                            <span className="text-brand-primary">{interviewInfo?.role || 'AI Interview'}</span>
                        </h1>
                        <p className="text-xl text-text-muted leading-relaxed">
                            Complete your registration to begin your AI-powered assessment. We'll use your resume to generate tailored questions.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                            { title: 'Resume Parsing', desc: 'Questions tailored to your experience.', icon: <FileText size={20} /> },
                            { title: 'Real-time Analysis', desc: 'Feedback based on your live responses.', icon: <CheckCircle2 size={20} /> },
                        ].map((feat, i) => (
                            <div key={i} className="glass p-6 rounded-3xl border-white/5 flex items-start gap-4">
                                <div className="p-3 rounded-2xl bg-brand-primary/10 text-brand-primary">
                                    {feat.icon}
                                </div>
                                <div>
                                    <h4 className="font-bold text-text-main">{feat.title}</h4>
                                    <p className="text-xs text-text-muted mt-1 leading-relaxed">{feat.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full lg:w-1/2"
                >
                    <div className="glass p-10 lg:p-12 rounded-[3.5rem] border-white/20 shadow-premium relative">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <h2 className="text-2xl font-bold tracking-tight">Candidate Details</h2>
                            
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold ml-2 text-text-main">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                                        <input 
                                            type="text" 
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            className="w-full bg-white dark:bg-white/5 border border-border-subtle rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all"
                                            placeholder="Enter your name"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold ml-2 text-text-main">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
                                        <input 
                                            type="email" 
                                            required
                                            disabled={!!inviteToken}
                                            value={formData.email}
                                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                                            className="w-full bg-white dark:bg-white/5 border border-border-subtle rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all opacity-80"
                                            placeholder="your@email.com"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold ml-2 text-text-main">Resume (PDF)</label>
                                    <div className="relative group cursor-pointer">
                                        <input 
                                            type="file" 
                                            accept=".pdf"
                                            required
                                            onChange={handleFileChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className={`w-full border-2 border-dashed rounded-[2rem] py-10 px-6 text-center transition-all ${
                                            resumeFile 
                                            ? 'border-emerald-500/50 bg-emerald-500/5' 
                                            : 'border-border-subtle hover:border-brand-primary bg-white dark:bg-white/5'
                                        }`}>
                                            <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4 transition-all ${
                                                resumeFile ? 'bg-emerald-500 text-white' : 'bg-brand-primary/10 text-brand-primary'
                                            }`}>
                                                {resumeFile ? <CheckCircle2 size={24} /> : <Upload size={24} />}
                                            </div>
                                            <p className="font-bold text-text-main">
                                                {resumeFile ? resumeFile.name : 'Upload your resume'}
                                            </p>
                                            <p className="text-xs text-text-muted mt-2">Maximum file size 5MB. PDF only.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 text-sm font-medium">
                                    <AlertCircle size={18} />
                                    {error}
                                </div>
                            )}

                            <button 
                                type="submit" 
                                disabled={submitting}
                                className="w-full bg-brand-primary hover:bg-brand-secondary text-white py-5 rounded-[2rem] font-black text-lg shadow-2xl shadow-brand-primary/40 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3 group disabled:opacity-70"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="animate-spin" size={24} />
                                        Generating Assessment...
                                    </>
                                ) : (
                                    <>
                                        Begin Interview
                                        <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default InterviewRegistration;
