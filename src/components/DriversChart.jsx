import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';

export const DriversChart = ({ data }) => {
  const { setActiveDriver, activeDriver } = useStressStore();
  const [displayData, setDisplayData] = useState([]);
  const count = useMotionValue(0);

  useEffect(() => {
    const total = data.reduce((acc, curr) => acc + curr.percentage, 0) || 1;
    const normalizedData = data.map(item => ({
      ...item,
      normalizedValue: (item.percentage / total) * 100
    }));

    const animation = animate(count, 100, {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        let currentTotal = 0;
        setDisplayData(normalizedData.map(item => {
          const start = currentTotal;
          const end = start + (item.normalizedValue * (latest / 100));
          currentTotal += item.normalizedValue;
          return { ...item, start, end };
        }));
      }
    });

    return animation.stop;
  }, [data, count]);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const colors = ["#14b8a6", "#0ea5e9", "#f43f5e", "#f59e0b", "#8b5cf6"];

  return (
    <div className="glass-panel inner-edge-light rounded-[2rem] p-8 md:col-span-1 lg:col-span-2 flex flex-col sm:flex-row items-center gap-6 min-h-[250px]">
      <div className="flex-1 w-full h-full min-h-[150px] relative flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="transparent" strokeWidth="6" className="stroke-slate-100" />
          {displayData.map((slice, i) => {
            const dashoffset = circumference - ((slice.end - slice.start) / 100) * circumference;
            const offset = ((slice.start) / 100) * circumference;
            const isHovered = activeDriver === slice.factor;
            const isFaded = activeDriver && activeDriver !== slice.factor;
            
            return (
              <motion.circle
                key={slice.factor}
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                strokeWidth={isHovered ? "8" : "6"}
                stroke={colors[i % colors.length]}
                strokeLinecap="round"
                className="transition-all duration-300 cursor-pointer"
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: dashoffset,
                  transform: `rotate(${(offset / circumference) * 360}deg)`,
                  transformOrigin: '50% 50%',
                  opacity: isFaded ? 0.3 : 1
                }}
                onMouseEnter={() => setActiveDriver(slice.factor)}
                onMouseLeave={() => setActiveDriver(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-semibold text-slate-800 tracking-tighter">Drivers</span>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col gap-3 w-full">
        <h3 className="text-xs tracking-[0.2em] uppercase text-slate-500 font-bold mb-2">System Load</h3>
        {data.map((c, i) => {
          const isHovered = activeDriver === c.factor;
          const isFaded = activeDriver && activeDriver !== c.factor;
          return (
            <div 
              key={i} 
              className={`flex justify-between items-center text-sm transition-opacity duration-300 cursor-pointer ${isFaded ? 'opacity-30' : 'opacity-100'}`}
              onMouseEnter={() => setActiveDriver(c.factor)}
              onMouseLeave={() => setActiveDriver(null)}
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
                <span className={`font-semibold ${isHovered ? 'text-slate-900' : 'text-slate-600'}`}>{c.factor}</span>
              </div>
              <span className={`font-mono ${isHovered ? 'text-slate-800 font-bold' : 'text-slate-400'}`}>{c.percentage}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DriversChart;
