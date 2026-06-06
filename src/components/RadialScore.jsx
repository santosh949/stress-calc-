import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

export const RadialScore = ({ score }) => {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  
  const count = useMotionValue(0);
  const [displayValue, setDisplayValue] = useState(0);

  const strokeDashoffset = useTransform(count, [0, 100], [circumference, 0]);

  useEffect(() => {
    const animation = animate(count, score, {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest))
    });
    return animation.stop;
  }, [score, count]);

  return (
    <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
      <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          strokeWidth="4"
          className="stroke-teal-900/5"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-teal-500 drop-shadow-[0_0_12px_rgba(20,184,166,0.4)]"
          style={{ 
            strokeDasharray: circumference,
            strokeDashoffset: strokeDashoffset
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-6xl sm:text-7xl font-light text-slate-800 tracking-tighter tabular-nums">
          {displayValue}
        </span>
      </div>
    </div>
  );
};

export default RadialScore;
