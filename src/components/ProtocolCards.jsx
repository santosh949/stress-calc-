import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';

const ChecklistItem = ({ item }) => {
  const [done, setDone] = useState(item.done);
  return (
    <div 
      className={`flex items-start gap-3 p-2 -mx-2 rounded-lg cursor-pointer transition-colors ${done ? 'opacity-50 line-through grayscale' : 'hover:bg-white/40'}`}
      onClick={() => setDone(!done)}
    >
      <div className={`w-4 h-4 mt-1 shrink-0 rounded flex items-center justify-center border transition-colors ${done ? 'bg-slate-300 border-slate-300' : 'border-slate-400'}`}>
        {done && <span className="text-white text-[10px]">✓</span>}
      </div>
      <span className="text-slate-700 text-sm font-medium">{item.text}</span>
    </div>
  );
};

export const ProtocolCards = () => {
  const { insights, activeDriver } = useStressStore();

  const getIntervention = (driver) => {
    switch(driver) {
      case 'Workload': return [{ id: 'w1', text: 'Block 25-minute Pomodoro sessions', done: false }, { id: 'w2', text: 'Mute non-essential notifications', done: false }];
      case 'Sleep Debt': return insights.sleepProtocol;
      case 'Screen Time': return [{ id: 'sc1', text: '20-20-20 rule implementation', done: false }, { id: 'sc2', text: 'Blue light filters enabled', done: false }];
      case 'Stimulants': return insights.dietProtocol;
      default: return null;
    }
  };

  const currentIntervention = activeDriver ? getIntervention(activeDriver) : null;

  return (
    <>
      <AnimatePresence mode="wait">
        {activeDriver ? (
          <motion.div 
            key="intervention"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-panel inner-edge-light rounded-[2rem] p-8 md:col-span-3 lg:col-span-4 bg-gradient-to-r from-teal-50/80 to-sky-50/80 min-h-[200px] flex flex-col justify-center"
          >
            <h3 className="text-xs tracking-[0.2em] uppercase text-teal-600 font-bold mb-4">Targeted Intervention: {activeDriver}</h3>
            <div className="flex flex-col gap-2">
              {currentIntervention?.map(item => (
                <ChecklistItem key={item.id} item={item} />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="default-protocols"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:col-span-3 lg:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col bg-gradient-to-br from-indigo-50/40 to-transparent">
              <h3 className="text-xs tracking-[0.2em] uppercase text-indigo-600 font-bold mb-4">Sleep Arch</h3>
              <div className="flex flex-col gap-1 flex-1">
                {insights.sleepProtocol.map(item => <ChecklistItem key={item.id} item={item} />)}
              </div>
            </div>

            <div className="glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col bg-gradient-to-br from-rose-50/40 to-transparent">
              <h3 className="text-xs tracking-[0.2em] uppercase text-rose-600 font-bold mb-4">Metabolic</h3>
              <div className="flex flex-col gap-1 flex-1">
                {insights.dietProtocol.map(item => <ChecklistItem key={item.id} item={item} />)}
              </div>
            </div>

            <div className="glass-panel inner-edge-light rounded-[2rem] p-8 flex flex-col bg-gradient-to-br from-teal-50/40 to-transparent">
              <h3 className="text-xs tracking-[0.2em] uppercase text-teal-600 font-bold mb-4">Balance</h3>
              <div className="flex flex-col gap-1 flex-1">
                {insights.balanceProtocol.map(item => <ChecklistItem key={item.id} item={item} />)}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProtocolCards;
