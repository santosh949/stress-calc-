import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring, useMotionTemplate } from 'framer-motion';
import { useStressStore } from '../store/useStressStore';

const DecryptText = ({ text }) => {
  const [displayText, setDisplayText] = useState('');
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*<>';

  useEffect(() => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(text.split('').map((letter, index) => {
        if (index < iteration) return text[index];
        return characters[Math.floor(Math.random() * characters.length)];
      }).join(''));

      if (iteration >= text.length) clearInterval(interval);
      iteration += 1 / 2; // Speed of decryption
    }, 30);
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayText}</span>;
};

export const LandingPane = () => {
  const { startAssessment } = useStressStore();
  const [activeCard, setActiveCard] = useState(0);
  const [direction, setDirection] = useState(1);
  const isScrolling = useRef(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // =======================================
  // 3D TILT & SPOTLIGHT LOGIC
  // =======================================
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const absoluteX = useMotionValue(-1000); // Start offscreen
  const absoluteY = useMotionValue(-1000);

  const handleMouseMove = (e) => {
    mouseX.set(e.clientX - window.innerWidth / 2);
    mouseY.set(e.clientY - window.innerHeight / 2);
    absoluteX.set(e.clientX);
    absoluteY.set(e.clientY);
  };

  const rotateX = useTransform(mouseY, [-500, 500], [8, -8]);
  const rotateY = useTransform(mouseX, [-500, 500], [-8, 8]);
  const smoothRotateX = useSpring(rotateX, { stiffness: 50, damping: 20 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 50, damping: 20 });

  const backgroundGradient = useMotionTemplate`radial-gradient(800px circle at ${absoluteX}px ${absoluteY}px, rgba(20, 184, 166, 0.12), transparent 40%)`;

  // =======================================
  // SCROLL LOCK LOGIC
  // =======================================
  useEffect(() => {
    const handleWheel = (e) => {
      e.preventDefault();
      if (isScrolling.current) return;
      
      const threshold = 30; 
      if (Math.abs(e.deltaY) < threshold) return;

      if (e.deltaY > 0 && activeCard < 2) {
        isScrolling.current = true;
        setDirection(1);
        setActiveCard(prev => prev + 1);
        setTimeout(() => { isScrolling.current = false; }, 1200);
      } else if (e.deltaY < 0 && activeCard > 0) {
        isScrolling.current = true;
        setDirection(-1);
        setActiveCard(prev => prev - 1);
        setTimeout(() => { isScrolling.current = false; }, 1200);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    
    let touchStartY = 0;
    const handleTouchStart = (e) => { touchStartY = e.touches[0].clientY; };
    const handleTouchMove = (e) => {
      e.preventDefault();
      if (isScrolling.current) return;
      
      const deltaY = touchStartY - e.touches[0].clientY;
      if (Math.abs(deltaY) < 30) return;

      if (deltaY > 0 && activeCard < 2) {
        isScrolling.current = true;
        setDirection(1);
        setActiveCard(prev => prev + 1);
        setTimeout(() => { isScrolling.current = false; }, 1200);
      } else if (deltaY < 0 && activeCard > 0) {
        isScrolling.current = true;
        setDirection(-1);
        setActiveCard(prev => prev - 1);
        setTimeout(() => { isScrolling.current = false; }, 1200);
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [activeCard]);

  // =======================================
  // 3D TUNNEL VARIANTS
  // =======================================
  const cardVariants = {
    enter: (direction) => ({
      opacity: 0,
      scale: direction > 0 ? 0.5 : 3,
      filter: "blur(20px)",
      y: direction > 0 ? "10%" : "-10%",
      zIndex: 0
    }),
    center: {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      y: "0%",
      zIndex: 10,
      transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] }
    },
    exit: (direction) => ({
      opacity: 0,
      scale: direction < 0 ? 0.5 : 3,
      filter: "blur(20px)",
      y: direction < 0 ? "10%" : "-10%",
      zIndex: 0,
      transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] }
    })
  };

  const inputsList = [
    { label: "Sleep Debt", icon: "ti-moon", range: "0 – 14 hrs", color: "text-indigo-600" },
    { label: "Caffeine", icon: "ti-coffee", range: "0 – 600 mg", color: "text-rose-600" },
    { label: "Workload", icon: "ti-brain", range: "1 – 10 scale", color: "text-sky-600" },
    { label: "Screen Time", icon: "ti-device-laptop", range: "0 – 16 hrs", color: "text-amber-600" },
    { label: "Activity", icon: "ti-run", range: "0 – 120 mins", color: "text-emerald-600" },
    { label: "Symptoms", icon: "ti-activity", range: "0 – 5 count", color: "text-fuchsia-600" }
  ];

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="relative w-full h-screen overflow-hidden bg-slate-50 touch-none perspective-[1500px]"
    >
      {/* SPOTLIGHT GLOW */}
      <motion.div 
        style={{ background: backgroundGradient }} 
        className="absolute inset-0 z-10 pointer-events-none"
      />
      
      {/* BACKGROUND MESH */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-teal-100/50 blur-[80px] animate-blob-1 mix-blend-multiply" />
        <div className="absolute top-[10%] right-[-10%] w-[50vw] h-[50vw] bg-sky-50/50 blur-[80px] animate-blob-2 mix-blend-multiply" />
        <div className="absolute top-[40%] left-[30%] w-[70vw] h-[70vw] bg-indigo-50/40 blur-[80px] animate-blob-3 mix-blend-multiply" />
      </div>

      {/* Progress Dots */}
      <div className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-50 pointer-events-none">
        {[0, 1, 2].map(i => (
           <div key={i} className={`w-2 h-2 rounded-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${activeCard === i ? 'bg-teal-600 scale-[2.5]' : 'bg-slate-300 scale-100'}`} />
        ))}
      </div>

      <AnimatePresence initial={false} custom={direction}>
        
        {/* PANEL 1: HERO */}
        {activeCard === 0 && (
          <motion.div
            key="card0"
            custom={direction}
            variants={cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 flex items-center justify-center p-6 z-20"
            style={{ perspective: isMobile ? "none" : "1500px" }}
          >
            <motion.div 
              style={!isMobile ? { rotateX: smoothRotateX, rotateY: smoothRotateY, transformStyle: "preserve-3d" } : undefined}
              className="relative w-full max-w-2xl bg-white/40 backdrop-blur-3xl border border-white/60 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.05)] rounded-[2.5rem] p-10 sm:p-16 flex flex-col items-center text-center"
            >
              <div className="flex flex-col items-center gap-1 mb-8" style={{ transform: "translateZ(50px)" }}>
                <span className="text-4xl sm:text-5xl font-medium tracking-tight text-slate-800">
                  <DecryptText text="Stop guessing." />
                </span>
                <span className="text-5xl sm:text-7xl font-bold tracking-tight text-teal-600">
                  <DecryptText text="Start measuring." />
                </span>
              </div>
              
              <p className="text-lg sm:text-xl text-slate-500 font-medium tracking-wide mb-10 leading-relaxed max-w-md" style={{ transform: "translateZ(30px)" }}>
                Your cognitive load is not a mystery.<br/>It is a highly trackable, quantifiable metric.
              </p>
              
              <div className="w-[30%] h-[1px] bg-teal-600/15 mb-10" />

              <div className="flex w-full justify-between items-center px-2 sm:px-8" style={{ transform: "translateZ(40px)" }}>
                {[
                  { top: "6 inputs", bottom: "Data points" },
                  { top: "1 score", bottom: "Stress Index" },
                  { top: "12-hr forecast", bottom: "Circadian window" }
                ].map((stat, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <span className="text-slate-800 font-bold text-base sm:text-lg mb-1">{stat.top}</span>
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-400 font-bold">{stat.bottom}</span>
                  </div>
                ))}
              </div>
              
              <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-3">Scroll</span>
                <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }} className="w-[1px] h-10 bg-gradient-to-b from-teal-500 to-transparent" />
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* PANEL 2: INPUTS */}
        {activeCard === 1 && (
          <motion.div
            key="card1"
            custom={direction}
            variants={cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 flex items-center justify-center p-6 z-20"
            style={{ perspective: isMobile ? "none" : "1500px" }}
          >
            <motion.div 
              style={!isMobile ? { rotateX: smoothRotateX, rotateY: smoothRotateY, transformStyle: "preserve-3d" } : undefined}
              className="w-full max-w-3xl bg-white/40 backdrop-blur-3xl border border-white/60 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.05)] rounded-[2.5rem] p-10 sm:p-14 flex flex-col items-center text-center"
            >
              <h2 className="text-4xl sm:text-5xl font-medium tracking-tight text-slate-800 mb-3" style={{ transform: "translateZ(50px)" }}>
                <DecryptText text="Six signals. Synthesized." />
              </h2>
              <p className="text-base font-medium text-slate-500 tracking-wide mb-12" style={{ transform: "translateZ(30px)" }}>Input your current state. The algorithm does the rest.</p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full" style={{ transform: "translateZ(40px)" }}>
                {inputsList.map((input, i) => (
                  <div key={i} className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white/40 border border-white/80 shadow-sm relative overflow-hidden group">
                    <div className={`absolute top-0 left-0 w-full h-1 opacity-20 group-hover:opacity-100 transition-opacity duration-300`} />
                    <i className={`ti ${input.icon} text-3xl ${input.color} mb-3 opacity-90`}></i>
                    <span className="font-bold text-slate-700 text-sm mb-1">{input.label}</span>
                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{input.range}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* PANEL 3: CTA & DASHBOARD */}
        {activeCard === 2 && (
          <motion.div
            key="card2"
            custom={direction}
            variants={cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 flex items-center justify-center p-6 z-30"
            style={{ perspective: isMobile ? "none" : "1500px" }}
          >
            <motion.div 
              style={!isMobile ? { rotateX: smoothRotateX, rotateY: smoothRotateY, transformStyle: "preserve-3d" } : undefined}
              className="relative w-full max-w-4xl bg-white/30 backdrop-blur-3xl border border-white/60 shadow-[0_30px_80px_-10px_rgba(0,0,0,0.08)] rounded-[2.5rem] p-10 sm:p-16 flex flex-col md:flex-row items-center gap-12 overflow-hidden"
            >
              <div className="absolute right-[-10%] top-1/2 -translate-y-1/2 w-[60%] h-[120%] rotate-12 opacity-30 pointer-events-none blur-[4px]">
                <div className="w-full h-full grid grid-cols-2 gap-4 p-4">
                  <div className="col-span-2 row-span-2 bg-gradient-to-br from-slate-200 to-slate-300 rounded-[2rem]" />
                  <div className="bg-gradient-to-br from-teal-200 to-teal-300 rounded-[2rem]" />
                  <div className="bg-gradient-to-br from-indigo-200 to-indigo-300 rounded-[2rem]" />
                  <div className="bg-gradient-to-br from-rose-200 to-rose-300 rounded-[2rem]" />
                  <div className="bg-gradient-to-br from-amber-200 to-amber-300 rounded-[2rem]" />
                </div>
              </div>

              <div className="relative z-10 flex flex-col items-start w-full md:w-3/5 text-left" style={{ transform: "translateZ(50px)" }}>
                <h2 className="text-5xl font-medium tracking-tight text-slate-800 mb-4 leading-tight">
                  <DecryptText text="Your baseline." /><br/><span className="font-bold text-teal-600"><DecryptText text="Quantified." /></span>
                </h2>
                <p className="text-lg font-medium text-slate-500 mb-10 leading-relaxed" style={{ transform: "translateZ(20px)" }}>
                  A living dashboard that reads your physiology and generates hyper-targeted recovery protocols.
                </p>
                
                <div className="flex flex-col gap-4 w-full mb-12" style={{ transform: "translateZ(30px)" }}>
                  {[
                    { icon: "ti-chart-radar", title: "System Matrix", desc: "5-axis physiological radar", color: "text-indigo-600" },
                    { icon: "ti-wave-sine", title: "Circadian Wave", desc: "12-hour trajectory forecast", color: "text-teal-600" },
                    { icon: "ti-checklist", title: "Recovery Protocols", desc: "NSDR, supplements, digital sunset", color: "text-rose-600" }
                  ].map((feature, i) => (
                    <div key={i} className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-white/60 border border-white/80 shadow-sm flex items-center justify-center shrink-0">
                        <i className={`ti ${feature.icon} ${feature.color} text-2xl`}></i>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-sm">{feature.title}</span>
                        <span className="text-sm text-slate-500 font-medium">{feature.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <motion.button
                  onClick={startAssessment}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{ transform: "translateZ(40px)" }}
                  className="group relative w-full py-5 rounded-2xl bg-slate-900 text-white font-bold tracking-[0.1em] uppercase text-sm shadow-[0_10px_30px_rgba(15,23,42,0.2)] transition-all duration-300 overflow-hidden"
                >
                  <span className="relative z-10">Begin Synthesis</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPane;
