import React from 'react';
import { motion } from 'framer-motion';

export const CognitiveBattery = ({ capacity }) => {
  const capValue = parseInt(capacity);
  const isLow = capValue < 30;
  const isMedium = capValue >= 30 && capValue < 70;
  
  const gradient = isLow 
    ? 'from-rose-500 to-red-500 shadow-rose-500/40' 
    : isMedium 
      ? 'from-amber-400 to-orange-500 shadow-amber-500/40' 
      : 'from-emerald-400 to-teal-500 shadow-teal-500/40';

  return (
    <div className="glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col justify-between h-full relative overflow-hidden group">
      
      {/* Background Glow */}
      <div className={`absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-[50px] opacity-20 bg-gradient-to-br ${gradient} transition-opacity duration-500 group-hover:opacity-40`} />

      <div>
        <h3 className="text-xs tracking-[0.2em] uppercase text-slate-500 font-bold mb-1">Cognitive Capacity</h3>
        <p className="text-xs text-slate-400 font-medium">Available Neural Bandwidth</p>
      </div>

      <div className="flex flex-col items-center justify-center py-6 flex-1">
        
        {/* The Battery Outline */}
        <div className="relative w-20 h-40 rounded-[2rem] border-[3px] border-slate-200/50 bg-white/30 p-2 flex flex-col justify-end overflow-hidden shadow-inner">
          {/* Battery Top Bump */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-3 rounded-t-lg bg-slate-200/50" />
          
          {/* The Liquid Fill */}
          <motion.div 
            initial={{ height: "0%", opacity: 0 }}
            animate={{ height: `${capValue}%`, opacity: 1 }}
            transition={{ duration: 1.5, type: "spring", bounce: 0.4 }}
            className={`w-full rounded-2xl bg-gradient-to-t ${gradient} relative shadow-lg`}
          >
            {/* Liquid Surface highlight */}
            <div className="absolute top-0 left-0 w-full h-2 bg-white/30 rounded-t-full" />
          </motion.div>
        </div>

      </div>

      <div className="flex justify-between items-end">
        <span className="text-4xl font-bold text-slate-800 tracking-tighter">{capValue}%</span>
        <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border shadow-sm ${
          isLow ? 'bg-rose-50 border-rose-200 text-rose-600' :
          isMedium ? 'bg-amber-50 border-amber-200 text-amber-600' :
          'bg-emerald-50 border-emerald-200 text-emerald-600'
        }`}>
          {isLow ? 'Depleted' : isMedium ? 'Stable' : 'Optimal'}
        </span>
      </div>
    </div>
  );
};

export default CognitiveBattery;
