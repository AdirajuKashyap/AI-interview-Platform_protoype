import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Brain, MessageSquare, Check, Star } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen pt-32 pb-12 transition-theme">
      {}
      <section className="px-6 max-w-5xl mx-auto text-center mb-32">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-8"
        >
          <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
            The Future of <br />
            <span className="text-brand-primary">Intelligent Interviewing</span>
          </h1>
          
          <p className="text-xl text-text-muted max-w-2xl mx-auto leading-relaxed">
            Revolutionize your hiring workflow with AI-driven assessments that go beyond the resume. Get deep insights into candidate potential instantly.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button className="bg-brand-primary hover:bg-brand-secondary text-white px-10 py-4 rounded-2xl font-semibold transition-all shadow-xl shadow-brand-primary/30 flex items-center justify-center gap-2 group">
              Get Started for Free
              <Zap size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-10 py-4 rounded-2xl font-semibold border border-border-subtle hover:bg-white/5 transition-all text-text-main">
              View Sample Report
            </button>
          </div>
        </motion.div>
      </section>

      {}
      <section className="px-6 max-w-7xl mx-auto py-24 border-t border-border-subtle">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl font-bold tracking-tight">Powerful Features for Modern Hiring</h2>
          <p className="text-text-muted max-w-2xl mx-auto text-lg">
            Everything you need to find the best talent, faster and fairer than ever before.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              title: "AI Screening",
              desc: "Deep context understanding of candidate responses.",
              icon: <Brain className="text-purple-500" size={28} />,
              color: "purple"
            },
            {
              title: "Voice Analysis",
              desc: "Accurate transcription and sentiment insights.",
              icon: <MessageSquare className="text-blue-500" size={28} />,
              color: "blue"
            },
            {
              title: "Instant Reports",
              desc: "Objective evaluation metrics delivered instantly.",
              icon: <Zap className="text-amber-500" size={28} />,
              color: "amber"
            },
            {
              title: "Bias Reduction",
              desc: "Ensuring fair assessment for every single applicant.",
              icon: <Check className="text-emerald-500" size={28} />,
              color: "emerald"
            }
          ].map((feature, i) => (
            <div key={i} className="glass p-8 rounded-[2rem] border-white/5 hover:scale-105 transition-all duration-300 group shadow-premium">
              <div className={`w-14 h-14 rounded-2xl bg-${feature.color}-500/10 flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-text-muted text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {}
      <section id="about" className="px-6 max-w-7xl mx-auto py-24 border-t border-border-subtle scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold">About AI Interview</h2>
            <p className="text-text-muted leading-relaxed text-lg">
              Our mission is to make hiring fair, efficient, and data-driven. We use state-of-the-art Large Language Models and Sentiment Analysis to evaluate candidates on soft skills, technical knowledge, and cultural fit.
            </p>
            <div className="space-y-4">
              {[
                "Objective metrics for every candidate",
                "Reduced unconscious bias in hiring",
                "Saves hundreds of hours in screening",
                "Advanced transcription and analysis"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                    <Check size={16} />
                  </div>
                  <span className="text-text-main">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass p-8 rounded-3xl space-y-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
                <Brain size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Cognitive Evaluation</h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  Our AI doesn't just look for keywords; it understands the context and depth of candidate answers.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                <MessageSquare size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Natural Interaction</h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  Voice-to-text integration allows for a natural conversation flow that feels like a real interview.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <footer className="px-6 max-w-7xl mx-auto py-12 border-t border-border-subtle text-center text-text-muted text-sm">
        <p>© 2026 AI Interview Platform. Built for the modern workforce.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
