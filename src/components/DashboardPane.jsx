import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';
import { RadialScore } from './RadialScore';
import { HistoryChart } from './HistoryChart';
import { DriversChart } from './DriversChart';
import { CircadianWave } from './CircadianWave';
import { CognitiveBattery } from './CognitiveBattery';
import { ActionChecklist } from './ActionChecklist';
import { NervousSystemCore } from './NervousSystemCore';
import { SystemRadar } from './SystemRadar';
import { RecoveryRoomOverlay } from './RecoveryRoomOverlay';
import { ConsultationTab } from './ConsultationTab';

const SkeletonBox = ({ className }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className={`glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col relative overflow-hidden ${className}`}
  >
    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_1.5s_infinite]" />
    <div className="h-3 bg-slate-200/50 rounded-full w-1/3 mb-6"></div>
    <div className="flex flex-col gap-3">
      <div className="h-3 bg-slate-200/50 rounded-full w-full"></div>
      <div className="h-3 bg-slate-200/50 rounded-full w-4/5"></div>
      <div className="h-3 bg-slate-200/50 rounded-full w-2/3"></div>
    </div>
  </motion.div>
);

const TypingText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState("");
  
  useEffect(() => {
    let i = 0;
    setDisplayedText("");
    const intervalId = setInterval(() => {
      setDisplayedText(text.substring(0, i));
      i++;
      if (i > text.length) clearInterval(intervalId);
    }, 20); // typing speed
    
    return () => clearInterval(intervalId);
  }, [text]);

  return <span>{displayedText}</span>;
};

const StatCard = ({ label, value, icon, colorClass }) => (
  <div className="glass-panel inner-edge-light rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group hover:scale-[1.02] transition-transform">
    <div className="flex justify-between items-start mb-4">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 ${colorClass}`}>
        <i className={`ti ${icon} text-lg`}></i>
      </div>
    </div>
    <div>
      <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 block mb-1">{label}</span>
      <span className={`text-xl font-bold tracking-tight ${colorClass.replace('text-', 'text-').replace('-500', '-700')}`}>{value}</span>
    </div>
  </div>
);

export const DashboardPane = () => {
  const { baseline, isAnalyzing, insights, resetStore } = useStressStore();
  const [showHistory, setShowHistory] = useState(false);
  const [showRecoveryRoom, setShowRecoveryRoom] = useState(false);
  const [activeTab, setActiveTab] = useState('telemetry'); // 'telemetry' | 'consultant'

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full max-w-6xl mx-auto flex flex-col gap-6 pb-20 px-4 sm:px-0" 
    >
      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4 gap-6 z-10">
        <div>
          <motion.h2 variants={itemVariants} className="text-5xl font-light text-slate-800 tracking-tight">System <span className="font-semibold text-teal-600">Diagnostics</span></motion.h2>
        </div>
        <div className="flex gap-3">
          <motion.button 
            variants={itemVariants}
            onClick={() => setShowHistory(!showHistory)}
            className="px-6 py-3 rounded-full border border-slate-200 bg-white/60 hover:bg-white text-xs uppercase tracking-widest text-slate-600 font-bold transition-all shadow-sm"
          >
            {showHistory ? 'Hide Trends' : 'View Trends'}
          </motion.button>
          <motion.button 
            variants={itemVariants}
            onClick={resetStore}
            className="px-6 py-3 rounded-full bg-slate-900 text-white hover:bg-teal-600 text-xs uppercase tracking-widest font-bold transition-all shadow-md"
          >
            Reset Session
          </motion.button>
        </div>
      </header>

      {/* MASSIVE TAB SWITCHER */}
      {!isAnalyzing && insights && (
        <motion.div variants={itemVariants} className="w-full flex justify-center mb-8 relative z-10">
          <div className="flex bg-white/40 backdrop-blur-md p-1.5 rounded-full border border-white/60 shadow-[0_10px_30px_rgba(0,0,0,0.05)] w-full max-w-sm relative">
            
            {/* Sliding Pill Indicator */}
            <motion.div 
              className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] bg-slate-900 rounded-full shadow-md z-0"
              animate={{ x: activeTab === 'telemetry' ? 0 : '100%' }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />

            <button 
              onClick={() => setActiveTab('telemetry')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold uppercase tracking-widest relative z-10 transition-colors duration-300 ${activeTab === 'telemetry' ? 'text-white' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <i className="ti ti-dashboard"></i> Telemetry
            </button>
            <button 
              onClick={() => setActiveTab('consultant')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold uppercase tracking-widest relative z-10 transition-colors duration-300 ${activeTab === 'consultant' ? 'text-white' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <i className="ti ti-message-chatbot"></i> Consultant
            </button>
          </div>
        </motion.div>
      )}

      {/* 
        ==================================================================
        THE NEW FLUID ARCHITECTURE (MASONRY-STYLE FLEX/GRID)
        ==================================================================
      */}

      <AnimatePresence mode="wait">
        {activeTab === 'telemetry' ? (
          <motion.div 
            key="telemetry-view"
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
            className="flex flex-col gap-6"
          >
            {/* ROW 1: The Human Diagnosis Hero */}
      <AnimatePresence mode="wait">
        {isAnalyzing ? (
          <SkeletonBox key="skel-hero" className="w-full min-h-[160px]" />
        ) : insights ? (
          <motion.div key="hero" variants={itemVariants} className="w-full glass-panel inner-edge-light rounded-[2.5rem] p-8 sm:p-12 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 via-indigo-400 to-rose-400" />
            <h3 className="text-xs tracking-[0.25em] uppercase text-indigo-500 font-bold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              AI Neural Synthesis
            </h3>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-medium text-slate-800 leading-tight tracking-tight">
              <TypingText text={insights.humanDiagnosis} />
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ROW 2: Core Biometrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[300px]">
        
        {/* The Main Score */}
        <motion.div variants={itemVariants} className="lg:col-span-3 glass-panel inner-edge-light rounded-[2.5rem] p-8 flex flex-col items-center justify-center relative overflow-hidden">
          <h3 className="text-xs tracking-[0.2em] uppercase text-slate-500 font-bold absolute top-8 left-8">Overall Stress Index</h3>
          <div className="w-full flex items-center justify-center mt-6">
            <RadialScore score={baseline.score} />
          </div>
          {!isAnalyzing && (
            <div className={`mt-6 px-5 py-2 rounded-full border text-xs font-bold tracking-widest uppercase shadow-sm ${
              baseline.level === 'Optimal' ? 'bg-teal-100 border-teal-200 text-teal-700' :
              baseline.level === 'Moderate' ? 'bg-amber-100 border-amber-200 text-amber-700' :
              'bg-rose-100 border-rose-200 text-rose-700'
            }`}>
              System: {baseline.level}
            </div>
          )}
        </motion.div>

        {/* 3D Nervous System Core */}
        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <SkeletonBox key="skel-core" className="lg:col-span-3" />
          ) : insights ? (
            <motion.div key="core" variants={itemVariants} className="lg:col-span-3">
              <NervousSystemCore />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Cognitive Capacity Battery */}
        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <SkeletonBox key="skel-battery" className="lg:col-span-2" />
          ) : insights ? (
            <motion.div key="battery" variants={itemVariants} className="lg:col-span-2">
              <CognitiveBattery capacity={insights.biometrics.cognitiveCapacity} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* 4 Small Data Points Grid */}
        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <SkeletonBox key="skel-stats" className="lg:col-span-4" />
          ) : insights ? (
            <motion.div key="stats" variants={itemVariants} className="lg:col-span-4 grid grid-cols-2 gap-4">
              <StatCard label="Estimated HRV" value={insights.estimatedHRV} icon="ti-activity" colorClass="text-emerald-500" />
              <StatCard label="Sleep Debt" value={insights.biometrics.sleepDebtAccumulation} icon="ti-moon" colorClass="text-indigo-500" />
              <StatCard label="Cortisol Risk" value={insights.biometrics.cortisolSpikeRisk} icon="ti-flame" colorClass={insights.biometrics.cortisolSpikeRisk === 'Critical' ? 'text-rose-600' : 'text-amber-500'} />
              <StatCard label="Recovery Window" value={insights.biometrics.recoveryWindow} icon="ti-clock" colorClass="text-sky-500" />
            </motion.div>
          ) : null}
        </AnimatePresence>

      </div>

      {/* ROW 3: Deep Visualizations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="wait">
          {isAnalyzing ? <SkeletonBox key="s1" /> : insights && (
            <motion.div key="v1" variants={itemVariants} className="h-full">
              <DriversChart data={insights.contributors} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {isAnalyzing ? <SkeletonBox key="s2" /> : insights && (
            <motion.div key="v2" variants={itemVariants} className="h-full">
              <SystemRadar />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {isAnalyzing ? <SkeletonBox key="s3" /> : insights && (
            <motion.div key="v3" variants={itemVariants} className="h-full">
              <CircadianWave />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ROW 4: Plain-English Action Plan & Recovery Trigger */}
      <AnimatePresence mode="wait">
        {isAnalyzing ? (
          <SkeletonBox key="skel-actions" className="w-full min-h-[200px]" />
        ) : insights ? (
          <motion.div key="actions" variants={itemVariants} className="w-full mt-4 flex flex-col md:flex-row gap-8">
            
            <div className="flex-1">
              <h3 className="text-sm tracking-[0.2em] uppercase text-slate-500 font-bold mb-6 pl-2">The Action Plan</h3>
              <ActionChecklist plan={insights.actionPlan} />
            </div>

            <div className="md:w-1/3 flex flex-col items-center justify-center p-8 glass-panel inner-edge-light rounded-[2rem] bg-gradient-to-b from-white/40 to-slate-100/40 text-center relative overflow-hidden group cursor-pointer hover:scale-[1.02] transition-transform" onClick={() => setShowRecoveryRoom(true)}>
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-500">
                <i className="ti ti-lungs text-3xl"></i>
              </div>
              <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-2">Enter Recovery Room</h3>
              <p className="text-sm text-slate-500 font-medium mb-6">Launch an AI-guided biofeedback protocol tailored to your current tension level.</p>
              <button className="px-6 py-2 rounded-full bg-slate-900 text-white text-xs font-bold uppercase tracking-widest hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-900/20">
                Begin Session
              </button>
            </div>

          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* History Chart Accordion */}
      <AnimatePresence>
        {showHistory && !isAnalyzing && insights && (
          <motion.div
            key="history-chart"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mt-8"
          >
            <HistoryChart />
          </motion.div>
        )}
      </AnimatePresence>

          </motion.div>
        ) : (
          <motion.div
            key="consultant-view"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <ConsultationTab />
          </motion.div>
        )}
      </AnimatePresence>

      <RecoveryRoomOverlay 
        isOpen={showRecoveryRoom} 
        onClose={() => setShowRecoveryRoom(false)} 
        score={baseline?.score || 50} 
      />

    </motion.div>
  );
};

export default DashboardPane;
