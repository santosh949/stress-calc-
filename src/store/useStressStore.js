import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabaseClient';
import { generateHealthInsights } from '../lib/aiClient';

export const useStressStore = create(
  persist(
    (set, get) => ({
      hasStarted: false,
  activeDriver: null,
  
  inputs: {
    sleep: 8,
    workload: 5,
    physicalActivity: 3,
    screenTime: 4,
    caffeineIntake: 2,
    symptoms: [],
    textLog: ''
  },
  
  baseline: {
    score: 0,
    level: 'Pending',
    isCalculated: false
  },
  
  isAnalyzing: false,
  insights: null,
  history: [],
  isHistoryLoading: false,
  chatHistory: [],

  addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
  startAssessment: () => set({ hasStarted: true }),
  setActiveDriver: (driver) => set({ activeDriver: driver }),
  
  setInputs: (newInputs) => set((state) => ({
    inputs: { ...state.inputs, ...newInputs }
  })),
  
  calculateStress: async () => {
    if (!navigator.onLine) {
      alert("No internet connection detected. Please connect to a network to analyze your telemetry.");
      return;
    }

    try {
      const { sleep, workload, physicalActivity, screenTime, caffeineIntake, symptoms } = get().inputs;
      
      let score = 50 
        + (Number(workload) * 4) 
        - ((Number(sleep) - 6) * 4) 
        - (Number(physicalActivity) * 2)
        + (Number(screenTime) * 2)
        + (Number(caffeineIntake) * 1.5)
        + ((symptoms || []).length * 3);
        
      score = Math.max(0, Math.min(100, Math.round(score)));
      
      let level = 'Moderate';
      if (score < 35) level = 'Optimal';
      else if (score > 65) level = 'Elevated';
      
      set({
        baseline: { score, level, isCalculated: true },
        isAnalyzing: true
      });
      
      get().saveStressLog(score, get().inputs);
      
      const llmInsights = await generateHealthInsights(get().inputs, score);
      
      const hrvValue = Math.max(20, Math.round(110 - (Number(workload) * 4) - (Math.max(0, 8 - Number(sleep)) * 5)));
      
      const trajBase = score;
      const predictedTrajectory = [
        trajBase, 
        Math.min(100, trajBase + 2), 
        Math.min(100, trajBase + 5), 
        Math.max(0, trajBase + 1), 
        Math.max(0, trajBase - 4), 
        Math.max(0, trajBase - 10)
      ];

      // Deep Biometrics Math
      const sleepLoss = Math.max(0, 8 - Number(sleep));
      const sleepDebtAccumulation = (sleepLoss * 1.5).toFixed(1);
      
      let cortisolSpikeRisk = 'Stable';
      if (Number(caffeineIntake) > 400 || Number(workload) >= 8 || (symptoms || []).length > 3) cortisolSpikeRisk = 'Critical';
      else if (Number(caffeineIntake) > 200 || Number(workload) >= 6 || (symptoms || []).length > 1) cortisolSpikeRisk = 'Elevated';
      
      const cognitiveCapacity = Math.max(5, Math.round(100 - (Number(workload) * 5) - (sleepLoss * 10) - (Number(screenTime) * 2)));
      
      const recoveryWindow = score > 75 ? "Immediate (NSDR Required)" : "8:00 PM - 10:00 PM";

      // Plain-English Diagnosis
      let humanDiagnosis = "";
      if (score > 75) {
        humanDiagnosis = `Your nervous system is redlining. You are running on just ${sleep} hours of sleep while pushing a level ${workload} cognitive load. The ${caffeineIntake}mg of caffeine is masking severe exhaustion with artificial adrenaline, putting you at extremely high risk for a severe afternoon crash.`;
      } else if (score > 40) {
        humanDiagnosis = `You are maintaining a steady output, but friction is slowly building in your system. Your ${screenTime} hours of screen time and moderate sleep debt are silently draining your cognitive battery. Implementing minor interventions now will prevent burnout later today.`;
      } else {
        humanDiagnosis = `Your system is currently in an optimal state of flow. Your solid balance of ${sleep} hours of sleep and ${physicalActivity} minutes of physical activity has created a highly resilient physiological baseline. You are primed for deep work.`;
      }

      // Actionable Simple Protocols
      const actionPlan = [
        {
          id: "immediate",
          timeframe: "Do This Right Now",
          action: score > 70 
            ? "Step away from all screens immediately and execute a 10-minute NSDR (Non-Sleep Deep Rest) protocol to dump cortisol." 
            : "Drink 16oz of water and focus your eyes on a distant horizon for 2 full minutes to relieve visual strain.",
          icon: "ti-bolt",
          color: "text-amber-500",
          bg: "bg-amber-500/10"
        },
        {
          id: "evening",
          timeframe: "Do This Tonight",
          action: sleepLoss > 0 
            ? "Initiate a hard digital sunset at 8:30 PM. No screens in the bedroom. You need to pay back your sleep debt." 
            : "Maintain your current evening routine. Your circadian rhythm is perfectly synced.",
          icon: "ti-moon",
          color: "text-indigo-500",
          bg: "bg-indigo-500/10"
        },
        {
          id: "diet",
          timeframe: "Dietary Shift",
          action: Number(caffeineIntake) > 200 
            ? "You have peaked on stimulants. Switch exclusively to water or herbal tea for the rest of the day to avoid a crash." 
            : "Eat a high-protein, low-carb meal next to stabilize your blood sugar and maintain your focus.",
          icon: "ti-coffee",
          color: "text-rose-500",
          bg: "bg-rose-500/10"
        }
      ];

      const mockInsights = {
        estimatedHRV: `${hrvValue}ms`,
        predictedTrajectory,
        humanDiagnosis: llmInsights?.humanDiagnosis || humanDiagnosis,
        consultation: llmInsights?.consultation || (get().inputs.textLog ? "I hear you. Dealing with those specific stressors takes a massive toll on your nervous system. Let's focus on immediately downregulating your cortisol levels so you can regain control of your day." : ""),
        biometrics: {
          cortisolSpikeRisk,
          sleepDebtAccumulation: `${sleepDebtAccumulation} hrs`,
          cognitiveCapacity: `${cognitiveCapacity}%`,
          recoveryWindow
        },
        actionPlan: llmInsights?.actionPlan || actionPlan,
        contributors: [
          { factor: 'Cognitive Load', percentage: Math.min(40, Number(workload) * 4) },
          { factor: 'Sleep Deficit', percentage: Math.max(5, 30 - Number(sleep) * 3) },
          { factor: 'Visual Strain', percentage: Math.min(25, Number(screenTime) * 2) },
          { factor: 'Stimulants', percentage: Math.min(15, Number(caffeineIntake) * 3) }
        ]
      };
      
      set({
        insights: mockInsights,
        isAnalyzing: false
      });
    } catch (err) {
      console.error('Crash in calculateStress', err);
      set({ isAnalyzing: false });
    }
  },

  saveStressLog: async (score, inputs) => {
    try {
      const { data, error } = await supabase
        .from('stress_logs')
        .insert([{ score, inputs, created_at: new Date().toISOString() }])
        .select();
        
      if (!error && data) {
        set((state) => ({ history: [...state.history, data[0]] }));
      }
    } catch (e) {
      console.warn('Telemetry save failed natively, falling back to local.', e);
    }
  },

  fetchHistory: async () => {
    set({ isHistoryLoading: true });
    try {
      const { data, error } = await supabase
        .from('stress_logs')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(30);
        
      if (!error && data) {
        set({ history: data });
      }
    } catch (e) {
      console.warn('History fetch failed.', e);
    } finally {
      set({ isHistoryLoading: false });
    }
  },
  
  resetStore: () => set({
    hasStarted: false,
    activeDriver: null,
    inputs: { sleep: 8, workload: 5, physicalActivity: 3, screenTime: 4, caffeineIntake: 2, symptoms: [], textLog: '' },
    baseline: { score: 0, level: 'Pending', isCalculated: false },
    isAnalyzing: false,
    insights: null,
    chatHistory: []
  })
    }),
    {
      name: 'stresscalc-storage',
      partialize: (state) => ({
        hasStarted: state.hasStarted,
        activeDriver: state.activeDriver,
        inputs: state.inputs,
        baseline: state.baseline,
        insights: state.insights,
        chatHistory: state.chatHistory,
        history: state.history
      }),
    }
  )
);
