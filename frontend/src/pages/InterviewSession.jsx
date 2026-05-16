import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Send, 
  Loader2,
  CheckCircle2,
  Monitor,
  Circle,
  Clock,
  Cpu,
  ShieldCheck,
  ChevronRight,
  MessageSquare,
  Activity
} from 'lucide-react';
import { submitResponse, completeInterview, startInterview, getInterviewQuestions } from '../api/candidates';

const InterviewSession = () => {
    const { token } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { candidateId: initialCandidateId, questions: initialQuestions, candidateName: initialCandidateName } = location.state || {};

    const [candidateId, setCandidateId] = useState(initialCandidateId);
    const [questions, setQuestions] = useState(initialQuestions || []);
    const [candidateName, setCandidateName] = useState(initialCandidateName || '');
    const [loading, setLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isRecording, setIsRecording] = useState(false);
    const [stream, setStream] = useState(null);
    const [videoEnabled, setVideoEnabled] = useState(true);
    const [audioEnabled, setAudioEnabled] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [timer, setTimer] = useState(0);
    const [transcript, setTranscript] = useState("");

    const videoRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const recognitionRef = useRef(null);

    useEffect(() => {
        const initInterview = async () => {
            
            if (initialCandidateId) {
                setCandidateId(initialCandidateId);
                try {
                    
                    await startInterview(initialCandidateId);
                    
                    if (!initialQuestions || initialQuestions.length === 0) {
                        const questionsData = await getInterviewQuestions(initialCandidateId);
                        setQuestions(questionsData);
                    }
                } catch (err) {
                    console.error('Failed to start interview:', err);
                }
                setLoading(false);
                startCamera();
            } else {
                
                navigate(`/interview/${token}`);
            }
        };
        
        initInterview();
        return () => stopCamera();
    }, []);

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                video: true, 
                audio: true 
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Error accessing media devices", err);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };

    const toggleVideo = () => {
        if (stream) {
            const videoTrack = stream.getVideoTracks()[0];
            videoTrack.enabled = !videoTrack.enabled;
            setVideoEnabled(videoTrack.enabled);
        }
    };

    const toggleAudio = () => {
        if (stream) {
            const audioTrack = stream.getAudioTracks()[0];
            audioTrack.enabled = !audioTrack.enabled;
            setAudioEnabled(audioTrack.enabled);
        }
    };

    const startRecording = () => {
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = handleRecordingStop;
        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsRecording(true);
        
        
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';
            
            recognition.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                setTranscript(finalTranscript || interimTranscript);
            };
            
            recognition.onerror = (event) => {
                console.error("Speech Recognition Error", event.error);
            };
            
            recognition.start();
            recognitionRef.current = recognition;
        } else {
            setTranscript("Live transcript not supported in this browser. However, AI will analyze your audio after submission.");
        }
        
        setTimer(0);
        const interval = setInterval(() => {
            setTimer(prev => prev + 1);
        }, 1000);
        mediaRecorderRef.current.timerInterval = interval;
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            clearInterval(mediaRecorderRef.current.timerInterval);
        }
    };

    const handleRecordingStop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        await handleNext(blob);
    };

    const handleNext = async (videoBlob = null) => {
        setSubmitting(true);
        const currentQuestion = questions[currentQuestionIndex];

        const formData = new FormData();
        formData.append('question_id', currentQuestion.id);
        formData.append('answer_text', transcript);
        if (videoBlob) {
            formData.append('audio_video', videoBlob, 'response.webm');
        }
        
        try {
            await submitResponse(candidateId, formData);
            setTranscript("");
            if (currentQuestionIndex < questions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
            } else {
                await completeInterview(candidateId);
                setIsFinished(true);
                stopCamera();
            }
        } catch (err) {
            console.error("Failed to submit response", err);
        } finally {
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading || !candidateId || questions.length === 0) {
        return (
            <div className="min-h-screen bg-bg-main flex items-center justify-center flex-col gap-4">
                <Loader2 className="animate-spin text-brand-primary" size={48} />
                <p className="text-text-muted text-sm font-medium">
                    {loading ? 'Initializing interview session...' : 'Loading questions...'}
                </p>
            </div>
        );
    }

    if (isFinished) {
        return (
            <div className="min-h-screen bg-bg-main flex items-center justify-center p-6 text-center">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="glass p-16 rounded-[4rem] border-white/10 max-w-2xl space-y-8 shadow-premium"
                >
                    <div className="w-24 h-24 bg-emerald-500 rounded-[3.5rem] flex items-center justify-center text-white mx-auto shadow-2xl shadow-emerald-500/30">
                        <CheckCircle2 size={48} />
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black text-text-main">Session Completed</h1>
                        <p className="text-lg text-text-muted leading-relaxed">
                            Thank you, <span className="text-brand-primary font-bold">{candidateName}</span>. Your interview has been successfully finalized.
                        </p>
                    </div>
                    <button 
                        onClick={() => navigate('/')}
                        className="bg-brand-primary text-white px-12 py-4.5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95"
                    >
                        Return Home
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-main flex flex-col lg:flex-row transition-theme">
            {}
            <div className="flex-[6.5] flex flex-col lg:h-screen bg-black overflow-hidden border-r border-border-subtle">
                {}
                <div className="flex-[7.5] relative overflow-hidden bg-black flex items-center justify-center">
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        muted 
                        playsInline
                        className={`w-full h-full object-cover transition-opacity duration-1000 ${videoEnabled ? 'opacity-100' : 'opacity-20'}`}
                    />
                    
                    {}
                    <div className="absolute top-8 left-8 flex items-center gap-4 z-20">
                        <div className="glass px-5 py-2.5 rounded-xl flex items-center gap-3 backdrop-blur-2xl border-white/10">
                            <div className={`w-2.5 h-2.5 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                            <span className="text-[9px] font-black uppercase tracking-widest text-white">
                                {isRecording ? 'Capturing response' : 'System Ready'}
                            </span>
                        </div>
                        {isRecording && (
                            <div className="bg-red-500 text-white px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                                <Clock size={12} />
                                {formatTime(timer)}
                            </div>
                        )}
                    </div>

                    {}
                    <div className="absolute bottom-6 left-8 flex gap-3 z-20">
                        <button 
                            onClick={toggleVideo}
                            className={`p-4 rounded-xl transition-all backdrop-blur-3xl border border-white/10 ${videoEnabled ? 'bg-white/5 text-white' : 'bg-rose-500 text-white'}`}
                        >
                            {videoEnabled ? <Video size={18} /> : <VideoOff size={18} />}
                        </button>
                        <button 
                            onClick={toggleAudio}
                            className={`p-4 rounded-xl transition-all backdrop-blur-3xl border border-white/10 ${audioEnabled ? 'bg-white/5 text-white' : 'bg-rose-500 text-white'}`}
                        >
                            {audioEnabled ? <Mic size={18} /> : <MicOff size={18} />}
                        </button>
                    </div>

                    {}
                    <AnimatePresence>
                        {submitting && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 z-[100] glass flex items-center justify-center backdrop-blur-xl bg-black/40"
                            >
                                <div className="text-center space-y-6">
                                    <div className="relative">
                                        <Loader2 className="animate-spin text-brand-primary mx-auto" size={60} />
                                        <Cpu className="absolute inset-0 m-auto text-brand-primary opacity-50 pulse" size={24} />
                                    </div>
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-black text-white uppercase tracking-widest">AI Analysis in Progress</h2>
                                        <p className="text-white/60 text-sm font-medium">Please wait while we process your response and prepare the next question.</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {}
                <div className="flex-[2.5] bg-brand-dark/95 border-t border-white/10 p-6 flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-brand-primary uppercase text-[9px] font-black tracking-widest opacity-60">
                        <MessageSquare size={14} />
                        Live AI Transcript
                    </div>
                    <div className="flex-1 text-white/50 text-xs font-medium leading-relaxed overflow-y-auto italic">
                        {transcript || "Transcription will begin once you start answering..."}
                    </div>
                </div>
            </div>

            {}
            <div className="flex-[3.5] bg-white dark:bg-brand-dark flex flex-col lg:h-screen">
                <div className="p-8 border-b border-border-subtle flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-brand-primary/10 rounded-lg">
                            <Cpu size={16} className="text-brand-primary" />
                        </div>
                        <span className="font-black text-[10px] uppercase tracking-widest text-text-muted text-gray-400">Assessment Unit</span>
                    </div>
                    <div className="text-[10px] font-black text-brand-primary bg-brand-primary/10 px-3 py-1.5 rounded-lg border border-brand-primary/20 uppercase tracking-tighter">
                        Q {currentQuestionIndex + 1} / {questions.length}
                    </div>
                </div>

                <div className="flex-1 p-10 flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div 
                            key={currentQuestionIndex}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="space-y-8"
                        >
                            <div className="w-10 h-1 bg-brand-primary rounded-full opacity-30" />
                            <div className="space-y-4">
                                <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary opacity-60">Candidate Assessment Prompt</span>
                                <h3 className="text-xl font-bold leading-relaxed text-text-main text-gray-800 dark:text-gray-100">
                                    {questions[currentQuestionIndex]?.question_text || 'Loading question...'}
                                </h3>
                            </div>
                            
                            {isRecording && (
                                <div className="flex items-center gap-1.5 pt-4">
                                    <Activity size={16} className="text-brand-primary animate-pulse mr-2" />
                                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                                        <motion.div 
                                            key={i}
                                            animate={{ height: [8, 24, 8] }}
                                            transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                                            className="w-1 bg-brand-primary/40 rounded-full"
                                        />
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="p-10 border-t border-border-subtle bg-bg-main/50 space-y-4">
                    {}
                    <textarea
                        value={transcript}
                        onChange={(e) => setTranscript(e.target.value)}
                        placeholder="Type your answer here or use voice recording below..."
                        className="w-full h-32 p-4 rounded-2xl border border-border-subtle bg-white dark:bg-white/5 text-text-main resize-none focus:border-brand-primary focus:outline-none transition-all"
                    />
                    
                    {!isRecording ? (
                        <button 
                            onClick={() => handleNext()}
                            disabled={submitting || !transcript.trim()}
                            className="w-full h-16 bg-brand-primary hover:bg-brand-secondary disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 group"
                        >
                            <Send size={18} />
                            Submit Answer
                        </button>
                    ) : (
                        <button 
                            onClick={stopRecording}
                            disabled={submitting}
                            className="w-full h-16 bg-white dark:bg-white/5 border border-border-subtle hover:border-brand-primary text-text-main rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95"
                        >
                            {submitting ? <Loader2 className="animate-spin text-brand-primary" size={20} /> : <Send size={20} className="text-brand-primary" />}
                            Submit Response
                        </button>
                    )}
                    
                    <div className="text-center">
                        <span className="text-xs text-text-muted">or</span>
                    </div>
                    
                    {!isRecording ? (
                        <button 
                            onClick={startRecording}
                            className="w-full h-16 bg-white dark:bg-white/5 border-2 border-brand-primary/30 hover:border-brand-primary text-brand-primary rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95 group"
                        >
                            <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Circle className="fill-brand-primary" size={14} />
                            </div>
                            Record Video Answer
                        </button>
                    ) : null}
                    
                    <div className="mt-8 flex items-center justify-center gap-4 opacity-30">
                        <ShieldCheck size={14} className="text-text-muted" />
                        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-text-muted">Proctoring Logic Enabled</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InterviewSession;
