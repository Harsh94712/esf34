// ─── Crisis Keyword Configuration ────────────────────────────────────────────
// Keywords are checked BEFORE the AI call — synchronous and zero-latency.
// Maintained as a plain config file so it can be updated without code changes.
// Words are lowercased; matching is case-insensitive and whole-word aware.

export const CRISIS_KEYWORDS_EN: string[] = [
  // Suicidal ideation
  'suicide', 'suicidal', 'kill myself', 'end my life', 'take my life',
  'want to die', 'better off dead', 'no reason to live', 'not worth living',
  'end it all', 'end everything',
  // Self-harm
  'self harm', 'self-harm', 'hurt myself', 'cut myself', 'cutting myself',
  'harming myself',
  // Hopelessness signals
  'no hope', 'hopeless', 'give up on life', 'cant go on', "can't go on",
  'nothing to live for',
  // Crisis phrases
  'emergency', 'crisis', 'in danger', 'going to hurt',
];

export const CRISIS_KEYWORDS_HI: string[] = [
  // Suicidal ideation (Hindi)
  'आत्महत्या', 'खुद को मारना', 'जिंदगी खत्म करना', 'जीना नहीं चाहता',
  'जीना नहीं चाहती', 'मरना चाहता हूं', 'मरना चाहती हूं', 'मर जाऊंगा',
  'मर जाऊंगी', 'जीने की इच्छा नहीं', 'जिंदगी से थक गया', 'जिंदगी से थक गई',
  // Self-harm (Hindi)
  'खुद को नुकसान', 'खुद को चोट', 'अपने आप को काटना',
  // Hopelessness (Hindi)
  'कोई उम्मीद नहीं', 'निराश', 'टूट गया', 'टूट गई', 'सब खत्म',
  // Crisis (Hindi)
  'मदद चाहिए', 'बहुत मुश्किल', 'खतरे में',
];

// Emergency helplines to display on crisis detection
export const EMERGENCY_RESOURCES = {
  en: {
    title: 'You\'re not alone. Please reach out for immediate support:',
    helplines: [
      { name: 'iCall (Tata Institute)', number: '9152987821', available: 'Mon–Sat, 8am–10pm' },
      { name: 'Vandrevala Foundation', number: '1860-2662-345', available: '24/7' },
      { name: 'NIMHANS Helpline', number: '080-46110007', available: '24/7' },
      { name: 'Snehi', number: '044-24640050', available: '24/7' },
    ],
    message: 'If you are in immediate danger, please call emergency services (112) right away.',
    groundingExercise: 'Take a slow deep breath. You are safe right now. Help is available.',
  },
  hi: {
    title: 'आप अकेले नहीं हैं। कृपया तुरंत सहायता के लिए संपर्क करें:',
    helplines: [
      { name: 'iCall (टाटा इंस्टीट्यूट)', number: '9152987821', available: 'सोम–शनि, सुबह 8 – रात 10' },
      { name: 'वंद्रेवाला फाउंडेशन', number: '1860-2662-345', available: '24/7' },
      { name: 'NIMHANS हेल्पलाइन', number: '080-46110007', available: '24/7' },
      { name: 'स्नेही', number: '044-24640050', available: '24/7' },
    ],
    message: 'अगर आप तत्काल खतरे में हैं, तो कृपया अभी आपातकालीन सेवाओं (112) को कॉल करें।',
    groundingExercise: 'एक गहरी सांस लें। अभी आप सुरक्षित हैं। मदद उपलब्ध है।',
  },
};
