import React from 'react';
import { motion } from 'framer-motion';

export const ActionChecklist = ({ plan }) => {
  if (!plan || plan.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      {plan.map((item, i) => (
        <motion.div 
          key={item.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: i * 0.15, type: "spring" }}
          className="glass-panel inner-edge-light rounded-3xl p-6 flex items-start gap-6 hover:scale-[1.02] transition-transform duration-300 cursor-pointer group"
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${item.bg} ${item.color} group-hover:scale-110 transition-transform duration-300`}>
            <i className={`ti ${item.icon} text-2xl`}></i>
          </div>
          
          <div className="flex flex-col gap-2">
            <span className={`text-xs font-bold uppercase tracking-widest ${item.color}`}>
              {item.timeframe}
            </span>
            <p className="text-slate-700 font-medium leading-relaxed text-sm sm:text-base">
              {item.action}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default ActionChecklist;
