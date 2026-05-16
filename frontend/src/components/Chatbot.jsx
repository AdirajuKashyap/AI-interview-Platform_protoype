import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Image as ImageIcon, Trash2, Link as LinkIcon, Globe, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const Chatbot = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState({ conversational_ai: false, ai_model: null, intelligent_expansion: false });
  const [messages, setMessages] = useState([
    { type: 'bot', text: "Hello! I'm your AI Interview Assistant. Ask me anything about interviews, resumes, careers, or upload images!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [webUrl, setWebUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const [consoleErrors, setConsoleErrors] = useState([]);

  useEffect(() => {
    const handleError = (event) => {
      const errorMsg = event.error?.message || event.message || "Unknown Runtime Error";
      setConsoleErrors(prev => [...new Set([...prev, errorMsg])].slice(-3));
    };

    const handleRejection = (event) => {
      const errorMsg = event.reason?.message || event.reason || "Unhandled Promise Rejection";
      setConsoleErrors(prev => [...new Set([...prev, errorMsg])].slice(-3));
    };

    const handleApiError = (event) => {
      const { status, message } = event.detail;
      const formattedError = `API ${status || 'Error'}: ${message}`;
      setConsoleErrors(prev => [...new Set([...prev, formattedError])].slice(-3));
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);
    window.addEventListener('api-error', handleApiError);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
      window.removeEventListener('api-error', handleApiError);
    };
  }, []);

  const renderMessageContent = (text) => {
    if (!text) return null;

    const linkRegex = /\[Link:\s+([^\s\]]+)(?:\s+([^\]]+))?\]/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = linkRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      const path = match[1];
      const label = match[2] || path;

      parts.push(
        <Link
          key={match.index}
          to={path}
          className="text-brand-primary underline hover:text-brand-secondary font-bold"
          onClick={() => setIsOpen(false)}
        >
          {label}
        </Link>
      );

      lastIndex = linkRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  useEffect(() => {
    checkAiStatus();
  }, []);

  const checkAiStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/chatbot/health`);
      setAiStatus({
        conversational_ai: response.data.features?.conversational_ai || false,
        ai_model: response.data.features?.ai_model || null,
        intelligent_expansion: response.data.features?.intelligent_expansion || false
      });
    } catch (error) {
      console.log('Could not check AI status');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() && !imageFile && !webUrl) return;

    const userMessage = input.trim();
    let displayText = userMessage;
    if (imageFile) {
      displayText = userMessage ? `${userMessage} [Image: ${imageFile.name}]` : `[Image: ${imageFile.name}]`;
    } else if (webUrl) {
      displayText = userMessage ? `${userMessage} [URL: ${webUrl}]` : `[Reading: ${webUrl}]`;
    }

    setMessages(prev => [...prev, { type: 'user', text: displayText }]);
    setInput('');
    setIsLoading(true);

    try {
      let response;

      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('message', userMessage);
        formData.append('current_path', location.pathname);
        formData.append('error_context', JSON.stringify(consoleErrors));

        response = await axios.post(`${API_URL}/api/chatbot/chat-with-image`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        setMessages(prev => [...prev, {
          type: 'bot',
          text: response.data.response
        }]);
      } else {
        response = await axios.post(`${API_URL}/api/chatbot/chat`, {
          message: userMessage,
          current_path: location.pathname,
          error_context: consoleErrors
        });

        setMessages(prev => [...prev, {
          type: 'bot',
          text: response.data.response
        }]);
      }

      setConsoleErrors([]);
    } catch (error) {
      console.error('Chat error:', error);
      let errorMessage = 'I apologize for the technical difficulty. Please try again or rephrase your question.';

      if (error.response?.status === 404) {
        errorMessage = 'Server endpoint not found. Please check if the backend is running.';
      } else if (error.response?.status === 413) {
        errorMessage = 'Image is too large. Please upload a smaller image (max 5MB).';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error: ' + (error.response?.data?.detail || 'Please try again later.');
      } else if (error.message === 'Network Error') {
        errorMessage = 'Cannot connect to server. Please check if the backend is running on ' + API_URL;
      }

      setMessages(prev => [...prev, {
        type: 'bot',
        text: errorMessage
      }]);
    } finally {
      setIsLoading(false);
      setImageFile(null);
      setImagePreview(null);
      setWebUrl('');
      setShowUrlInput(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file (PNG, JPG, JPEG, etc.)');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        alert('Image size should be less than 10MB');
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUrlSubmit = () => {
    if (webUrl.trim()) {
      handleSend();
    }
  };

  const clearChat = async () => {
    setMessages([
      { type: 'bot', text: "Hello! I'm your AI Interview Assistant. Ask me anything about interviews, resumes, careers, or upload images!" }
    ]);
    
    try {
      await axios.post(`${API_URL}/api/chatbot/clear-history`);
    } catch (error) {
      console.log('Could not clear history on backend');
    }
  };

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-brand-primary hover:bg-brand-secondary text-white rounded-full shadow-lg shadow-brand-primary/30 flex items-center justify-center transition-all hover:scale-110"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-[480px] bg-bg-secondary rounded-2xl shadow-2xl shadow-black/20 border border-border-subtle overflow-hidden z-50"
          >
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-brand-primary to-brand-secondary">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center relative">
                  <Bot size={24} className="text-white" />
                  {aiStatus.conversational_ai && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-brand-primary flex items-center justify-center" title="AI Active">
                      <Sparkles size={10} className="text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-white">AI Interview Assistant</h3>
                  <p className="text-xs text-white/80">
                    {aiStatus.conversational_ai
                      ? 'AI Powered - Ask me anything!'
                      : aiStatus.intelligent_expansion
                        ? ' Smart Expansion - Detailed Answers'
                        : ' Smart Chat - Ready to help'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={clearChat}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                  title="Clear chat"
                >
                  <Trash2 size={18} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="h-[500px] overflow-y-auto p-4 space-y-4 bg-bg-main">
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start gap-2 max-w-[80%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.type === 'user' ? 'bg-brand-primary/20' : 'bg-purple-500/20'
                      }`}>
                      {msg.type === 'user' ? (
                        <User size={14} className="text-brand-primary" />
                      ) : (
                        <Bot size={14} className="text-purple-500" />
                      )}
                    </div>
                    <div className={`p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.type === 'user'
                      ? 'bg-brand-primary text-white rounded-br-md'
                      : 'bg-bg-tertiary text-text-main rounded-bl-md border border-border-subtle'
                      }`}>
                      {renderMessageContent(msg.text)}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="flex items-center gap-2 bg-bg-tertiary p-3 rounded-2xl rounded-bl-md border border-border-subtle">
                    <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-bg-secondary border-t border-border-subtle">
              {imagePreview && (
                <div className="mb-3 relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-16 w-auto rounded-lg border border-border-subtle"
                  />
                  <button
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                    title="Remove image"
                  >
                    <Trash2 size={12} />
                  </button>
                  <p className="text-xs text-text-muted mt-1">{imageFile.name}</p>
                </div>
              )}

              {showUrlInput && (
                <div className="mb-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={webUrl}
                    onChange={(e) => setWebUrl(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleUrlSubmit()}
                    placeholder="https://example.com"
                    className="flex-1 bg-bg-main border border-brand-primary rounded-xl px-4 py-2 text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-primary transition-colors"
                  />
                  <button
                    onClick={() => setShowUrlInput(false)}
                    className="p-2 text-text-muted hover:text-red-500 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-text-muted hover:text-brand-primary transition-colors"
                  title="Upload image"
                >
                  <ImageIcon size={20} />
                </button>
                <button
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="p-2 text-text-muted hover:text-brand-primary transition-colors"
                  title="Add URL context"
                >
                  <Globe size={20} />
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    imageFile ? "Add optional text..." :
                      webUrl ? "Ask about the webpage..." :
                        "Type your question, upload an image..."
                  }
                  className="flex-1 bg-bg-main border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-primary transition-colors"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || (!input.trim() && !imageFile && !webUrl)}
                  className="p-2 bg-brand-primary hover:bg-brand-secondary disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
