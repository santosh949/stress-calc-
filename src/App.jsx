import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStressStore } from './store/useStressStore';
import { LandingPane } from './components/LandingPane';
import { InputPane } from './components/InputPane';
import { DashboardPane } from './components/DashboardPane';
import './index.css';

export default function App() {
  const { hasStarted, baseline } = useStressStore();

  return (
    <main className="app-root relative min-h-screen w-full bg-[#FAFAFA] text-slate-800 font-sans selection:bg-teal-500/20">
      
      {/* Light Theme Liquid Mesh Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] bg-teal-100/60 rounded-full blur-[80px] animate-orb-1 mix-blend-multiply" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-sky-100/60 rounded-full blur-[80px] animate-orb-2 mix-blend-multiply" />
        <div className="absolute top-[20%] left-[40%] w-[40vw] h-[40vw] max-w-[500px] max-h-[500px] bg-rose-50/60 rounded-full blur-[80px] animate-orb-3 mix-blend-multiply" />
      </div>

      <div className={`view-container relative z-10 w-full min-h-screen flex ${!hasStarted ? 'items-start justify-center p-0' : 'items-center justify-center p-4 sm:p-8'}`}>
        
        {/* Active View Router with Cross-Fade */}
        <AnimatePresence mode="wait">
          {!hasStarted ? (
            <motion.div 
              key="landing-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <LandingPane />
            </motion.div>
          ) : !baseline.isCalculated ? (
            <motion.div 
              key="input-view"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40, filter: "blur(10px)" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-5xl flex items-center justify-center flex-1 relative z-20"
            >
              <InputPane />
            </motion.div>
          ) : (
            <motion.div 
              key="dashboard-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-7xl py-12"
            >
              <DashboardPane />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
