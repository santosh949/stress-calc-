import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';
import { chatWithTherapist } from '../lib/aiClient';

const NeuralWaveform = () => (
  <div className="flex items-center gap-1 h-6 px-2">
    {[1, 2, 3, 4].map((i) => (
      <motion.div
        key={i}
        animate={{ height: ["20%", "100%", "20%"] }}
        transition={{ duration: 1, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
        className="w-1 bg-indigo-500 rounded-full"
      />
    ))}
  </div>
);

export const ConsultationTab = () => {
  const { chatHistory, addChatMessage, baseline, insights } = useStressStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);
  const initializedRef = useRef(false);
  const isWaitingRef = useRef(false);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  // Initialize with the AI Consultation if chat is empty
  useEffect(() => {
    if (initializedRef.current) return;
    if (chatHistory.length === 0) {
      initializedRef.current = true;
      if (insights?.consultation && insights.consultation !== 'None') {
        addChatMessage({ role: 'assistant', content: insights.consultation });
      } else {
        addChatMessage({ 
          role: 'assistant', 
          content: `I'm analyzing your physiological telemetry. You have a stress score of ${baseline.score}/100. How are you feeling physically right now?` 
        });
      }
    }
  }, [chatHistory.length, insights, addChatMessage, baseline.score]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping || isWaitingRef.current) return;

    isWaitingRef.current = true;
    const userMsg = { role: 'user', content: input.trim() };
    addChatMessage(userMsg);
    setInput('');
    setIsTyping(true);

    const fullHistory = [...chatHistory, userMsg];
    const aiResponse = await chatWithTherapist(fullHistory, baseline, insights?.biometrics);
    
    addChatMessage({ role: 'assistant', content: aiResponse });
    setIsTyping(false);
    isWaitingRef.current = false;
  };

  return (
    <div className="w-full flex flex-col h-[70vh] min-h-[500px] glass-panel inner-edge-light rounded-[2.5rem] overflow-hidden relative border-t border-white/40">
      
      {/* Header */}
      <div className="p-6 border-b border-white/20 bg-white/30 backdrop-blur-md z-10 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 rounded-full blur-md animate-pulse opacity-50" />
            <div className="relative w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center border border-white">
              <i className="ti ti-brain text-2xl"></i>
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 tracking-widest uppercase">System AI</h2>
            <p className="text-xs text-indigo-500 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 block"></span> Connected
            </p>
          </div>
        </div>
      </div>

      {/* Chat History */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar scroll-smooth">
        <AnimatePresence>
          {chatHistory.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] md:max-w-[70%] p-5 rounded-3xl text-sm md:text-base leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-slate-900 text-white rounded-br-sm shadow-[0_10px_20px_rgba(15,23,42,0.1)]' 
                  : 'bg-white border border-slate-100 text-slate-700 rounded-bl-sm shadow-[0_10px_30px_rgba(0,0,0,0.03)]'
              }`}>
                {msg.content}
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex justify-start w-full"
            >
              <div className="p-4 rounded-3xl rounded-bl-sm bg-white/50 border border-white/60 shadow-sm backdrop-blur-sm">
                <NeuralWaveform />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Pill */}
      <div className="p-6 bg-gradient-to-t from-slate-50/80 to-transparent pt-10">
        <form onSubmit={handleSend} className="relative group">
          <div className="absolute inset-0 bg-indigo-500/10 rounded-full blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-center bg-white border border-slate-200 rounded-full p-2 shadow-[0_10px_30px_rgba(0,0,0,0.05)] focus-within:shadow-[0_10px_40px_rgba(99,102,241,0.15)] focus-within:border-indigo-300 transition-all duration-300">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell me how you're feeling right now..."
              className="flex-1 bg-transparent border-none outline-none px-6 py-3 text-slate-700 placeholder-slate-400 font-medium"
              disabled={isTyping}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isTyping}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                input.trim() && !isTyping 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:scale-105' 
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <i className="ti ti-arrow-up text-xl"></i>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};

export default ConsultationTab;
