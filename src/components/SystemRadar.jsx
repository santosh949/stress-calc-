import React from 'react';
import { motion } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';

export const SystemRadar = () => {
  const { inputs } = useStressStore();
  
  // Map inputs to 0-1 scale for the 5 axes
  const data = [
    { axis: 'Recovery', value: Math.min(1, Number(inputs.sleep) / 10) },
    { axis: 'Strain', value: Math.min(1, Number(inputs.workload) / 10) },
    { axis: 'Output', value: Math.min(1, Number(inputs.physicalActivity) / 120) }, // 120 mins max scale
    { axis: 'Toxicity', value: Math.min(1, Number(inputs.screenTime) / 12) }, // 12 hrs max scale
    { axis: 'Chemical', value: Math.min(1, Number(inputs.caffeineIntake) / 400) } // 400mg max scale
  ];

  const size = 200;
  const center = size / 2;
  const radius = (size / 2) - 30;

  // Generate polygon points based on data
  const generatePoints = (dataset, r) => {
    return dataset.map((d, i) => {
      const angle = (Math.PI / 2) - (2 * Math.PI * i / data.length);
      const x = center + (r * d.value) * Math.cos(angle);
      const y = center - (r * d.value) * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  };

  const dataPoints = generatePoints(data, radius);
  const bgPointsFull = generatePoints(data.map(() => ({value: 1})), radius);
  const bgPointsMid = generatePoints(data.map(() => ({value: 0.5})), radius);

  return (
    <div className="glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col items-center justify-center relative min-h-[250px] w-full">
      <h3 className="absolute top-8 left-8 text-xs tracking-[0.2em] uppercase text-slate-500 font-bold">System Matrix</h3>
      
      <div className="relative w-full max-w-[200px] aspect-square mt-4">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full overflow-visible drop-shadow-sm">
          
          {/* Background Web */}
          <polygon points={bgPointsFull} fill="transparent" stroke="currentColor" strokeWidth="1" className="text-slate-200" />
          <polygon points={bgPointsMid} fill="transparent" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" className="text-slate-200" />
          
          {/* Axis Lines */}
          {data.map((_, i) => {
            const angle = (Math.PI / 2) - (2 * Math.PI * i / data.length);
            const x = center + radius * Math.cos(angle);
            const y = center - radius * Math.sin(angle);
            return (
              <line key={`axis-${i}`} x1={center} y1={center} x2={x} y2={y} stroke="currentColor" strokeWidth="1" className="text-slate-200" />
            );
          })}

          {/* Data Polygon */}
          <motion.polygon
            points={dataPoints}
            fill="rgba(20, 184, 166, 0.15)"
            stroke="rgba(20, 184, 166, 0.8)"
            strokeWidth="3"
            strokeLinejoin="round"
            className="drop-shadow-[0_0_10px_rgba(20,184,166,0.4)]"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, type: "spring", bounce: 0.4 }}
            style={{ transformOrigin: "50% 50%" }}
          />
          
          {/* Axis Labels */}
          {data.map((d, i) => {
            const angle = (Math.PI / 2) - (2 * Math.PI * i / data.length);
            const x = center + (radius + 15) * Math.cos(angle);
            const y = center - (radius + 15) * Math.sin(angle);
            return (
              <text 
                key={`label-${i}`} 
                x={x} 
                y={y} 
                textAnchor="middle" 
                alignmentBaseline="middle"
                className="text-[10px] font-bold uppercase tracking-wider fill-slate-400"
              >
                {d.axis}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default SystemRadar;
