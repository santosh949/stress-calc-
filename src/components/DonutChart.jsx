import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

export const DonutChart = ({ data }) => {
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
    <div className="relative w-full h-full min-h-[200px] flex items-center justify-center">
      <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          strokeWidth="6"
          className="stroke-slate-100"
        />
        {displayData.map((slice, i) => {
          const dashoffset = circumference - ((slice.end - slice.start) / 100) * circumference;
          const offset = ((slice.start) / 100) * circumference;
          return (
            <motion.circle
              key={slice.factor}
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              strokeWidth="6"
              stroke={colors[i % colors.length]}
              strokeLinecap="round"
              className="drop-shadow-sm"
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: dashoffset,
                transform: `rotate(${(offset / circumference) * 360}deg)`,
                transformOrigin: '50% 50%'
              }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-slate-800 tracking-tight">Drivers</span>
      </div>
    </div>
  );
};
