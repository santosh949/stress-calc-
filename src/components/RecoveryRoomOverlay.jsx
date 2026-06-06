import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { startTherapeutics, stopTherapeutics, playPhaseChime } from '../lib/audioEngine';

export const RecoveryRoomOverlay = ({ isOpen, onClose, score }) => {
  const [activePhase, setActivePhase] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minute session

  // Determine protocol based on stress score
  const isCritical = score > 70;
  const protocol = isCritical
    ? {
        name: "Physiological Sigh",
        description: "Emergency down-regulation to dump cortisol.",
        color: "from-rose-500 to-orange-500",
        shadow: "shadow-rose-500/50",
        phases: [
          { label: "Deep Inhale", duration: 2000, scale: 1.8, opacity: 0.9, instruction: "Breathe in deeply through the nose." },
          { label: "Top-up Inhale", duration: 1000, scale: 2.2, opacity: 1, instruction: "Quick sharp inhale to fully expand lungs." },
          { label: "Long Exhale", duration: 6000, scale: 0.8, opacity: 0.4, instruction: "Slowly sigh all the air out through the mouth." },
          { label: "Rest", duration: 1000, scale: 0.8, opacity: 0.3, instruction: "Pause briefly." }
        ]
      }
    : {
        name: "Box Breathing",
        description: "Regain focus and enter flow state.",
        color: "from-teal-400 to-emerald-500",
        shadow: "shadow-teal-500/50",
        phases: [
          { label: "Inhale", duration: 4000, scale: 2, opacity: 0.9, instruction: "Breathe in through the nose." },
          { label: "Hold", duration: 4000, scale: 2, opacity: 0.6, instruction: "Hold at the top." },
          { label: "Exhale", duration: 4000, scale: 0.8, opacity: 0.4, instruction: "Breathe out through the mouth." },
          { label: "Hold", duration: 4000, scale: 0.8, opacity: 0.3, instruction: "Hold at the bottom." }
        ]
      };

  const currentPhase = protocol.phases[activePhase];

  // The State Machine for the Breathing Loop
  useEffect(() => {
    let timeoutId;
    if (isActive && isOpen) {
      timeoutId = setTimeout(() => {
        setActivePhase((prev) => (prev + 1) % protocol.phases.length);
      }, currentPhase.duration);
    }
    return () => clearTimeout(timeoutId);
  }, [isActive, isOpen, activePhase, currentPhase.duration, protocol.phases.length]);

  // Play Audio Chime on Phase Change
  useEffect(() => {
    if (isActive && isOpen) {
      playPhaseChime();
    }
  }, [activePhase, isActive, isOpen]);

  // Overall Session Timer
  useEffect(() => {
    let timerId;
    if (isActive && isOpen && timeLeft > 0) {
      timerId = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }
    return () => clearInterval(timerId);
  }, [isActive, isOpen, timeLeft]);

  // Audio Engine Lifecycle
  useEffect(() => {
    if (isActive && isOpen) {
      startTherapeutics(isCritical ? 'relax' : 'focus');
    } else {
      stopTherapeutics();
    }
    
    // Cleanup on unmount or close
    return () => stopTherapeutics();
  }, [isActive, isOpen, isCritical]);

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setActivePhase(0);
      setIsActive(false);
      setTimeLeft(120);
    } else {
      stopTherapeutics();
    }
  }, [isOpen]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
          animate={{ opacity: 1, backdropFilter: "blur(40px)" }}
          exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 p-6 overflow-hidden"
        >
          {/* Header Controls */}
          <div className="absolute top-8 left-8 right-8 flex justify-between items-center z-10">
            <div className="flex flex-col">
              <h2 className="text-sm tracking-[0.3em] uppercase text-slate-400 font-bold mb-1">Recovery Room</h2>
              <p className="text-xs text-slate-500">{protocol.description}</p>
            </div>
            <button 
              onClick={onClose}
              className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 transition-colors"
            >
              <i className="ti ti-x text-2xl"></i>
            </button>
          </div>

          {/* Central Breathing UI */}
          <div className="relative w-full max-w-2xl flex-1 flex flex-col items-center justify-center mt-12">
            
            {/* Timer Ring (Optional aesthetic background) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-10" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="white" strokeWidth="0.5" />
            </svg>

            {/* The Animated Sphere */}
            <div className="relative w-48 h-48 flex items-center justify-center mb-16">
              <motion.div
                animate={
                  isActive 
                    ? { scale: currentPhase.scale, opacity: currentPhase.opacity } 
                    : { scale: 1, opacity: 0.5 }
                }
                transition={{ duration: isActive ? currentPhase.duration / 1000 : 1, ease: "easeInOut" }}
                className={`absolute w-32 h-32 rounded-full bg-gradient-to-br ${protocol.color} ${protocol.shadow} blur-xl`}
              />
              <motion.div
                animate={
                  isActive 
                    ? { scale: currentPhase.scale } 
                    : { scale: 1 }
                }
                transition={{ duration: isActive ? currentPhase.duration / 1000 : 1, ease: "easeInOut" }}
                className={`relative w-24 h-24 rounded-full bg-gradient-to-br ${protocol.color} shadow-2xl border border-white/20 flex items-center justify-center z-10`}
              >
                {/* Inner Symbol */}
                <i className={`ti ${isCritical ? 'ti-lungs' : 'ti-focus-2'} text-4xl text-white/80`}></i>
              </motion.div>
            </div>

            {/* Text Guidance */}
            <div className="h-24 flex flex-col items-center justify-center text-center">
              <AnimatePresence mode="wait">
                <motion.h1 
                  key={isActive ? currentPhase.label : 'standby'}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-4xl md:text-6xl font-light text-white tracking-tight mb-4"
                >
                  {isActive ? currentPhase.label : protocol.name}
                </motion.h1>
              </AnimatePresence>
              
              <AnimatePresence mode="wait">
                <motion.p
                  key={isActive ? currentPhase.instruction : 'desc'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-slate-400 text-sm md:text-base font-medium tracking-wide max-w-xs text-center"
                >
                  {isActive ? currentPhase.instruction : "Ready when you are."}
                </motion.p>
              </AnimatePresence>
            </div>

          </div>

          {/* Footer Controls */}
          <div className="absolute bottom-12 w-full flex flex-col items-center gap-6 z-10">
            {!isActive && timeLeft === 120 && (
              <div className="flex items-center gap-2 text-indigo-300 bg-indigo-900/30 px-4 py-2 rounded-full border border-indigo-500/30 shadow-lg mb-2">
                <i className="ti ti-headphones text-lg"></i>
                <span className="text-xs font-bold uppercase tracking-widest">Wear headphones for Binaural Audio</span>
              </div>
            )}
            
            <div className="text-slate-500 font-mono text-xl tracking-widest">
              {formatTime(timeLeft)}
            </div>
            
            <button 
              onClick={() => setIsActive(!isActive)}
              disabled={timeLeft === 0}
              className={`px-12 py-4 rounded-full text-sm uppercase tracking-[0.2em] font-bold transition-all ${
                isActive 
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' 
                  : 'bg-white text-slate-900 shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:scale-105'
              }`}
            >
              {timeLeft === 0 ? 'Session Complete' : isActive ? 'Pause Session' : 'Begin Protocol'}
            </button>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RecoveryRoomOverlay;
