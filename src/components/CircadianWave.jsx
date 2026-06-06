import React from 'react';
import { motion } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';

export const CircadianWave = () => {
  const { inputs } = useStressStore();
  
  // We simulate a waveform shift based on sleep debt and caffeine
  // Perfect day = smooth bell curve. 
  // High caffeine + low sleep = steep spike and hard crash.
  
  const width = 300;
  const height = 100;
  
  // Base Sine Wave (Optimal Circadian Rhythm)
  const generateWave = (shiftX = 0, spikeY = 1) => {
    const points = [];
    for (let i = 0; i <= width; i += 10) {
      const normalizedX = (i / width) * Math.PI; // 0 to PI
      const y = Math.sin(normalizedX - shiftX) * height * spikeY;
      points.push(`${i},${height - Math.max(0, y)}`);
    }
    return `M 0,${height} L ${points.join(' L ')} L ${width},${height} Z`;
  };

  const baselinePath = generateWave(0, 0.6);
  
  // Warped Wave based on inputs
  const sleepDebt = Math.max(0, 8 - Number(inputs.sleep));
  const caffeine = Number(inputs.caffeineIntake);
  
  const shift = (sleepDebt / 8) * 0.5; // Delays the curve
  const spike = 0.6 + (caffeine / 10) * 0.6; // Spikes the curve
  
  const actualPath = generateWave(shift, spike);

  return (
    <div className="glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col justify-between relative min-h-[250px] w-full overflow-hidden">
      <div className="relative z-10 flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xs tracking-[0.2em] uppercase text-indigo-600 font-bold mb-1">Circadian Wave</h3>
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Baseline vs. Actual</p>
        </div>
      </div>
      
      <div className="absolute inset-x-0 bottom-0 w-full h-[150px]">
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full">
          
          {/* Baseline Curve (Dashed/Ghost) */}
          <motion.path
            d={baselinePath}
            fill="rgba(148, 163, 184, 0.1)"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="text-slate-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />

          {/* Actual Warped Curve */}
          <motion.path
            d={actualPath}
            fill="url(#gradient-wave)"
            stroke="currentColor"
            strokeWidth="3"
            className="text-indigo-500 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          />
          
          <defs>
            <linearGradient id="gradient-wave" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(99, 102, 241, 0.4)" />
              <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};

export default CircadianWave;
