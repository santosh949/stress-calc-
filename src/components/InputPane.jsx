import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';
import { parseVoiceToInputs } from '../lib/aiClient';

const questions = [
  { id: 'sleep', label: 'How many hours did you sleep last night?', desc: 'Neural Recovery Metric', type: 'number', min: 0, max: 24, step: 1, icon: 'ti-moon', colorFrom: '#818cf8', colorTo: '#c084fc', unit: 'hrs' },
  { id: 'caffeineIntake', label: 'Total caffeine intake?', desc: 'Central Nervous System Stimulant', type: 'number', min: 0, max: 800, step: 50, icon: 'ti-coffee', colorFrom: '#fb7185', colorTo: '#fda4af', unit: 'mg' },
  { id: 'workload', label: 'Rate your cognitive workload today', desc: '1 = Light, 10 = Overwhelming', type: 'number', min: 1, max: 10, step: 1, icon: 'ti-brain', colorFrom: '#38bdf8', colorTo: '#7dd3fc', unit: 'lvl' },
  { id: 'screenTime', label: 'Total screen time today?', desc: 'Digital Eye Strain & Dopamine Drain', type: 'number', min: 0, max: 24, step: 1, icon: 'ti-device-laptop', colorFrom: '#fbbf24', colorTo: '#fcd34d', unit: 'hrs' },
  { id: 'physicalActivity', label: 'Physical activity duration?', desc: 'Metabolic Output', type: 'number', min: 0, max: 180, step: 15, icon: 'ti-run', colorFrom: '#34d399', colorTo: '#6ee7b7', unit: 'min' },
  { id: 'symptoms', label: 'Select acute physiological markers', desc: 'Tap to select all active symptoms', type: 'tags', options: ['Brain Fog', 'Tense Jaw', 'Fatigue', 'Anxious', 'Irritable', 'Headache', 'Eye Strain', 'Restless'], icon: 'ti-activity', colorFrom: '#c084fc', colorTo: '#f472b6' },
  { id: 'textLog', label: 'Cognitive state logging', desc: 'Briefly describe your mental state...', type: 'textarea', icon: 'ti-writing', colorFrom: '#94a3b8', colorTo: '#cbd5e1' }
];

export const InputPane = () => {
  const { inputs, setInputs, calculateStress } = useStressStore();
  const [mode, setMode] = useState('voice'); // 'voice' or 'manual'
  const [step, setStep] = useState(0);
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event) => {
        console.error('Speech error', event.error);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const submitVoiceAnalysis = async () => {
    if (!transcript) return;
    setIsParsing(true);
    if (isListening) recognitionRef.current?.stop();
    setIsListening(false);
    
    const parsedData = await parseVoiceToInputs(transcript);
    if (parsedData) {
      setInputs(parsedData);
      calculateStress();
    } else {
      // Fallback
      setMode('manual');
      setIsParsing(false);
    }
  };

  // Manual Handlers
  const handleNext = (e) => {
    if (e) e.preventDefault();
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      calculateStress();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const toggleTag = (tag) => {
    const currentTags = inputs.symptoms || [];
    if (currentTags.includes(tag)) {
      setInputs({ symptoms: currentTags.filter(t => t !== tag) });
    } else {
      setInputs({ symptoms: [...currentTags, tag] });
    }
  };

  const updateNumber = (id, delta, min, max) => {
    const currentVal = Number(inputs[id] || 0);
    const newVal = Math.max(min, Math.min(max, currentVal + delta));
    setInputs({ [id]: newVal });
  };

  const currentQ = questions[step];
  const ambientColorFrom = mode === 'voice' ? (isListening ? '#f43f5e' : '#38bdf8') : currentQ.colorFrom;
  const ambientColorTo = mode === 'voice' ? (isListening ? '#fb923c' : '#818cf8') : currentQ.colorTo;

  return (
    <div className="w-full relative flex items-center justify-center min-h-[80vh]">
      
      {/* IMMERSIVE AMBIENT BACKGROUND */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none transition-colors duration-1000 ease-in-out">
        <motion.div 
          animate={{ background: `radial-gradient(circle at 50% 50%, ${ambientColorFrom}40 0%, transparent 60%)` }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[80vw] h-[80vw] rounded-full blur-[100px] mix-blend-multiply"
        />
        <motion.div 
          animate={{ background: `radial-gradient(circle at 50% 50%, ${ambientColorTo}40 0%, transparent 60%)` }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }}
          className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full blur-[100px] mix-blend-multiply"
        />
      </div>

      <div className="relative w-full max-w-4xl bg-white/40 backdrop-blur-3xl border border-white/60 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] p-8 sm:p-16 overflow-hidden">
        
        {/* Mode Toggle Header */}
        <div className="flex justify-between items-center mb-12 relative z-10">
          <h2 className="text-sm tracking-[0.25em] uppercase text-slate-800 font-bold">
            Data <span className="text-teal-600">Acquisition</span>
          </h2>
          <div className="flex bg-white/50 rounded-full p-1 border border-white/60 shadow-sm">
            <button 
              onClick={() => setMode('voice')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${mode === 'voice' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Voice AI
            </button>
            <button 
              onClick={() => setMode('manual')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${mode === 'manual' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Manual
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'voice' ? (
            /* VOICE AI MODE */
            <motion.div
              key="voice-mode"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col items-center justify-center min-h-[400px] text-center"
            >
              {!recognitionRef.current ? (
                <div className="text-slate-500">Your browser does not support Voice Recognition. Please use Manual Mode.</div>
              ) : isParsing ? (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-200 border-t-indigo-500 animate-spin" />
                  <h3 className="text-xl text-slate-800 font-bold tracking-tight">AI is parsing your brain dump...</h3>
                </div>
              ) : (
                <>
                  <div className="relative mb-12">
                    {/* Glowing Aura when listening */}
                    {isListening && (
                      <motion.div 
                        initial={{ scale: 1, opacity: 0 }}
                        animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 bg-rose-500 rounded-full blur-2xl"
                      />
                    )}
                    <button 
                      onClick={toggleListening}
                      className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center text-5xl transition-all duration-300 shadow-2xl ${
                        isListening 
                          ? 'bg-rose-500 text-white shadow-rose-500/50 scale-110' 
                          : 'bg-slate-900 text-white hover:bg-slate-800 hover:scale-105 shadow-slate-900/30'
                      }`}
                    >
                      <i className={`ti ${isListening ? 'ti-player-record' : 'ti-microphone'}`}></i>
                    </button>
                  </div>

                  <div className="w-full max-w-xl h-32 relative">
                    {!isListening && !transcript && (
                      <p className="text-slate-400 text-lg font-medium">
                        Click the mic and tell me about your day.<br/>
                        <span className="text-sm font-normal">Mention sleep, caffeine, workload, screen time...</span>
                      </p>
                    )}
                    {(isListening || transcript) && (
                      <p className="text-slate-700 text-xl font-medium leading-relaxed italic">
                        "{transcript || 'Listening...'}"
                      </p>
                    )}
                  </div>

                  <AnimatePresence>
                    {transcript && !isListening && (
                      <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={submitVoiceAnalysis}
                        className="mt-8 px-8 py-4 rounded-full bg-indigo-600 text-white font-bold uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-3"
                      >
                        <i className="ti ti-wand"></i> Process With AI
                      </motion.button>
                    )}
                  </AnimatePresence>
                </>
              )}
            </motion.div>

          ) : (
            /* MANUAL INPUT MODE (Legacy) */
            <motion.div
              key="manual-mode"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {/* Progress Header */}
              <div className="flex justify-between items-center mb-16 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg">
                    <i className={`ti ${currentQ.icon} text-white text-xl`}></i>
                  </div>
                  <h2 className="text-sm tracking-[0.25em] uppercase text-slate-800 font-bold">
                    Signal <span className="text-teal-600">0{step + 1}</span> <span className="text-slate-300 mx-1">/</span> 0{questions.length}
                  </h2>
                </div>
                <div className="flex gap-2">
                  {questions.map((_, i) => (
                    <div key={i} className={`h-1.5 rounded-full transition-all duration-700 ease-out ${i === step ? 'w-12 bg-slate-800' : i < step ? 'w-3 bg-teal-500' : 'w-3 bg-slate-200'}`} />
                  ))}
                </div>
              </div>

              {/* Split View Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 relative min-h-[300px]">
                
                {/* Left: Copy */}
                <div className="flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`copy-${currentQ.id}`}
                      initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col"
                    >
                      <h1 className="text-4xl sm:text-5xl font-light tracking-tight text-slate-800 mb-6 leading-tight">
                        {currentQ.label}
                      </h1>
                      <p className="text-slate-500 text-sm tracking-[0.15em] uppercase font-bold">
                        {currentQ.desc}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Right: Inputs */}
                <div className="flex flex-col justify-center items-center lg:items-start w-full">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`input-${currentQ.id}`}
                      initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full flex justify-center lg:justify-start"
                    >
                      <form onSubmit={handleNext} className="w-full flex justify-center lg:justify-start">
                        
                        {currentQ.type === 'textarea' ? (
                          <div className="w-full relative group">
                            <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-indigo-400 rounded-3xl blur-xl opacity-0 group-focus-within:opacity-20 transition-opacity duration-500" />
                            <textarea
                              autoFocus
                              className="relative z-10 w-full bg-white/60 border border-white/80 focus:border-teal-400 focus:bg-white outline-none text-slate-800 p-8 text-xl font-medium rounded-3xl transition-all resize-none h-64 shadow-[0_10px_30px_rgba(0,0,0,0.05)] placeholder-slate-300"
                              value={inputs[currentQ.id] || ''}
                              onChange={(e) => setInputs({ [currentQ.id]: e.target.value })}
                              placeholder="Type here..."
                            />
                          </div>
                        ) : currentQ.type === 'tags' ? (
                          <div className="flex flex-wrap gap-3 w-full">
                            {currentQ.options.map(tag => {
                              const isSelected = (inputs.symptoms || []).includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => toggleTag(tag)}
                                  className={`px-6 py-4 rounded-2xl text-sm font-bold tracking-wide transition-all duration-300 border ${
                                    isSelected 
                                      ? 'bg-slate-900 text-white border-slate-900 shadow-[0_10px_20px_rgba(15,23,42,0.2)] scale-105' 
                                      : 'bg-white/50 text-slate-500 border-white/80 hover:bg-white hover:text-slate-800 shadow-sm hover:scale-105 hover:shadow-[0_10px_20px_rgba(0,0,0,0.05)]'
                                  }`}
                                >
                                  {tag}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-8 bg-white/30 p-10 rounded-[3rem] border border-white/60 shadow-[0_20px_40px_rgba(0,0,0,0.03)] w-full max-w-sm">
                            <div className="flex items-center justify-center gap-6 w-full">
                              <button 
                                type="button" 
                                onClick={() => updateNumber(currentQ.id, -currentQ.step, currentQ.min, currentQ.max)}
                                className="w-16 h-16 rounded-full bg-white border border-slate-100 shadow-[0_10px_20px_rgba(0,0,0,0.05)] flex items-center justify-center text-3xl font-light text-slate-400 hover:text-slate-800 hover:scale-110 active:scale-95 transition-all duration-300"
                              >
                                <i className="ti ti-minus text-2xl"></i>
                              </button>
                              
                              <div className="relative flex flex-col items-center w-32">
                                <motion.div 
                                  key={inputs[currentQ.id]}
                                  initial={{ y: -20, opacity: 0, scale: 0.8 }}
                                  animate={{ y: 0, opacity: 1, scale: 1 }}
                                  className="text-7xl font-bold text-slate-800 tabular-nums tracking-tighter"
                                >
                                  {inputs[currentQ.id] || 0}
                                </motion.div>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mt-2 absolute -bottom-6">
                                  {currentQ.unit}
                                </span>
                              </div>

                              <button 
                                type="button" 
                                onClick={() => updateNumber(currentQ.id, currentQ.step, currentQ.min, currentQ.max)}
                                className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 shadow-[0_10px_20px_rgba(15,23,42,0.2)] flex items-center justify-center text-3xl font-light text-white hover:bg-teal-600 hover:border-teal-600 hover:scale-110 active:scale-95 transition-all duration-300"
                              >
                                <i className="ti ti-plus text-2xl"></i>
                              </button>
                            </div>
                            
                            {/* Subtle visual range track */}
                            <div className="w-full h-2 bg-slate-200/50 rounded-full overflow-hidden mt-4">
                              <motion.div 
                                className="h-full bg-slate-800 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${((inputs[currentQ.id] || 0) / currentQ.max) * 100}%` }}
                                transition={{ type: "spring", damping: 20 }}
                              />
                            </div>
                          </div>
                        )}
                      </form>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-16 pt-8 border-t border-slate-200/50 flex justify-between items-center relative z-10">
                <button 
                  onClick={handleBack} 
                  disabled={step === 0}
                  className={`group flex items-center gap-3 text-slate-400 hover:text-slate-800 transition-all font-bold text-sm uppercase tracking-widest ${step === 0 ? 'opacity-0 pointer-events-none' : ''}`}
                >
                  <div className="w-10 h-10 rounded-full bg-white/50 border border-white/80 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <i className="ti ti-arrow-left"></i>
                  </div>
                  Back
                </button>
                
                <button 
                  onClick={handleNext}
                  className="group flex items-center gap-4 pl-8 pr-3 py-3 rounded-full bg-slate-900 text-white font-bold uppercase tracking-widest text-sm hover:bg-teal-600 transition-all shadow-[0_10px_20px_rgba(15,23,42,0.15)] hover:shadow-[0_10px_30px_rgba(20,184,166,0.3)]"
                >
                  {step === questions.length - 1 ? 'Analyze System' : 'Next Signal'}
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-teal-600 transition-colors">
                    <i className="ti ti-arrow-right text-lg"></i>
                  </div>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default InputPane;
