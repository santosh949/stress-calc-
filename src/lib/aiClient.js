// Simple client to interact with the Groq API for lightning-fast inference
// Using llama3-8b-8192 for the perfect balance of intelligence and instant speed

const GROQ_API_KEY = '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';

export const generateHealthInsights = async (inputs, score) => {
  if (!navigator.onLine) {
    return null;
  }

  const prompt = `
You are an elite, empathetic health coach and neurobiology expert.
The user has a physiological stress score of ${score}/100 (0 is optimal, 100 is critical).
Their current metrics for today are:
- Sleep last night: ${inputs.sleep || 0} hours
- Caffeine intake: ${inputs.caffeineIntake || 0} mg
- Cognitive Workload: ${inputs.workload || 0}/10
- Screen Time: ${inputs.screenTime || 0} hours
- Physical Activity: ${inputs.physicalActivity || 0} minutes
- Active Symptoms: ${inputs.symptoms?.join(', ') || 'None'}
- Text Log: "${inputs.textLog || 'None'}"

Generate a highly personalized diagnostic payload in strictly valid JSON format. Do not include markdown formatting or backticks around the JSON.
The JSON must have this exact structure:
{
  "humanDiagnosis": "A 2-sentence, highly empathetic and scientifically accurate physiological diagnosis based on their numerical inputs (sleep, caffeine, etc). Speak directly to the user (e.g. 'You are running on...').",
  "consultation": "A 3-sentence empathetic, neutral consultation. Directly address the specific reasons they said they are stressed in their text log. Validate their feelings and provide reassurance. If their text log is 'None', return an empty string.",
  "actionPlan": [
    {
      "id": "immediate",
      "timeframe": "Do This Right Now",
      "action": "One simple, immediate action to take right now based on their worst metric.",
      "icon": "ti-bolt",
      "color": "text-amber-500",
      "bg": "bg-amber-500/10"
    },
    {
      "id": "evening",
      "timeframe": "Do This Tonight",
      "action": "One specific evening protocol to help them recover for tomorrow.",
      "icon": "ti-moon",
      "color": "text-indigo-500",
      "bg": "bg-indigo-500/10"
    },
    {
      "id": "diet",
      "timeframe": "Dietary Shift",
      "action": "One nutritional or hydration protocol.",
      "icon": "ti-coffee",
      "color": "text-rose-500",
      "bg": "bg-rose-500/10"
    }
  ]
}
`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      throw new Error('Failed to fetch from Groq API');
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error('AI Generation Failed, falling back to heuristic math:', error);
    return null;
  }
};

export const parseVoiceToInputs = async (transcript) => {
  const prompt = `
You are an expert data extraction AI. Read the user's voice transcript and extract their physiological metrics.
Transcript: "${transcript}"

Estimate the following values based on their words. If they don't mention a metric, make a logical guess based on their tone, or use a neutral baseline.
Return strictly valid JSON format. Do not wrap in markdown or backticks.
{
  "sleep": Number (0-12, default 7),
  "caffeineIntake": Number (0-1000, mg. e.g. 1 coffee = 100mg. default 100),
  "workload": Number (1-10, 1=bored, 10=overwhelmed. default 5),
  "screenTime": Number (0-16, hours. default 4),
  "physicalActivity": Number (0-300, minutes. default 30),
  "symptoms": Array of Strings (e.g. ["Headache", "Brain Fog", "Anxiety"]. Keep empty if none),
  "textLog": "${transcript}"
}
`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2, // Low temp for extraction accuracy
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) throw new Error('Failed to parse voice');

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error('Voice parsing failed:', error);
    return null;
  }
};

export const chatWithTherapist = async (messages, baseline, biometrics) => {
  if (!navigator.onLine) {
    return "I cannot connect to the server right now. Please check your internet connection.";
  }

  const systemPrompt = {
    role: "system",
    content: `You are the StressCalc AI Health Companion, an elite, highly empathetic neurobiology expert and therapist.
Your goal is to help the user reduce their stress through actionable, calming conversation.
Current User State:
- Stress Score: ${baseline.score}/100 (${baseline.level})
- Sleep Debt: ${biometrics?.sleepDebtAccumulation || 'Unknown'}
- Cortisol Risk: ${biometrics?.cortisolSpikeRisk || 'Unknown'}
- Cognitive Capacity: ${biometrics?.cognitiveCapacity || 'Unknown'}

Rules:
1. Be extremely empathetic and validating.
2. Keep responses brief, scannable, and directly applicable. Do not write massive essays.
3. Use plain English, but reference their physiological metrics when relevant.
4. Do not use markdown headers (e.g. # or ##). Bold text and bullet points are fine.`
  };

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [systemPrompt, ...messages],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return `API Error ${response.status}: ${errText}`;
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Chat failed:', error);
    return `Network Error: ${error.message}`;
  }
};
