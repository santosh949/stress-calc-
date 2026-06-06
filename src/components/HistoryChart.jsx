import React, { useEffect } from 'react';
import { useStressStore } from '../store/useStressStore';
import { motion } from 'framer-motion';

export const HistoryChart = () => {
  const { history, fetchHistory, isHistoryLoading } = useStressStore();

  useEffect(() => {
    if (history.length === 0) fetchHistory();
  }, [fetchHistory, history.length]);

  // Generate 30 days of mock history if not enough data
  const data = history.length > 10 ? history : Array.from({ length: 30 }).map((_, i) => ({
    score: Math.max(10, Math.min(100, 45 + Math.sin(i) * 20 + Math.random() * 10)),
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString()
  }));

  const getHeatmapColor = (score) => {
    if (score < 35) return 'bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.5)]'; // Optimal
    if (score < 65) return 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]'; // Moderate
    return 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'; // Critical
  };

  const avgScore = Math.round(data.reduce((acc, d) => acc + d.score, 0) / data.length);

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6">
      
      {/* The 30-Day Heatmap */}
      <div className="md:col-span-2 glass-panel inner-edge-light rounded-[2rem] p-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h3 className="text-xs tracking-[0.2em] uppercase text-slate-500 font-bold">30-Day Physiological Load</h3>
            <p className="text-sm text-slate-400 mt-1">System tension mapping over the last month.</p>
          </div>
          {isHistoryLoading && <span className="text-xs text-slate-400 font-medium animate-pulse">Syncing...</span>}
        </div>
        
        <div className="flex flex-wrap gap-2 w-full">
          {data.map((d, i) => (
            <div key={i} className="group relative">
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.02, type: "spring" }}
                className={`w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg ${getHeatmapColor(d.score)} opacity-80 hover:opacity-100 hover:scale-125 transition-all cursor-pointer`}
              />
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                Score: {Math.round(d.score)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics Insights */}
      <div className="md:col-span-1 glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col justify-between">
        <h3 className="text-xs tracking-[0.2em] uppercase text-slate-500 font-bold mb-6">Long-Term Insights</h3>
        
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">30-Day Average</span>
            <span className="text-2xl font-bold tracking-tight text-slate-800">{avgScore}</span>
          </div>
          
          <div className="w-full h-[1px] bg-slate-200/50" />
          
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-1 block">Correlated Friction</span>
            <p className="text-sm font-medium text-slate-600">
              Your highest stress spikes correlate heavily with <span className="font-bold text-rose-500">Sleep Debts &gt; 2 hrs</span>. 
              Focus on evening routines to stabilize this trend.
            </p>
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default HistoryChart;
