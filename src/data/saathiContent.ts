export type LanguageCode = 'en' | 'hi' | 'kn' | 'ta' | 'mr' | 'te' | 'bn' | 'gu';

export type CapabilityId = 'plan' | 'create' | 'explain';

export interface CapabilityItem {
  id: CapabilityId;
  badge: string;
  title: string;
}

export interface TeacherPrompt {
  id: string;
  question: string;
}

export interface VariantBCapabilityCard {
  id: 'knowledge' | 'plan' | 'field';
  kicker: string;
  title: string;
  description: string;
  example: string;
}

export interface VariantBFlowStep {
  step: string;
  label: string;
  detail: string;
}

export interface VariantBScenarioCard {
  id: string;
  category: string;
  duration: string;
  question: string;
  outcomeSummary: string;
  goalLabel: string;
  goalText: string;
  objectiveLabel: string;
  objectiveText: string;
  actionLabel: string;
  actionText: string;
  sourceText: string;
  outputNote: string;
}

export interface VariantBContent {
  heroTitle: string;
  heroSubtitle: string;
  trustedText: string;
  voiceLabel: string;
  voiceListeningHint: string;
  voicePausedHint: string;
  voiceTapHint: string;
  voiceScript: string;
  cardsHeading: string;
  cardsSubheading: string;
  cards: VariantBCapabilityCard[];
  flowHeading: string;
  flowSteps: VariantBFlowStep[];
  scenariosHeading: string;
  scenariosSubheading: string;
  previewCue: string;
  selectedCue: string;
  scenarios: VariantBScenarioCard[];
}

export interface HomeContent {
  loginButton: string;
  tempBannerPrefix: string;
  tempBannerLink: string;
  tempBannerSuffix: string;
  greeting: string;
  suggestionsHeading: string;
  suggestions: string[];
  inputPlaceholder: string;
  disclaimer: string;
  newChatLabel: string;
  backToHeroLabel: string;
  speakNow: string;
  secUnit: string;
  convertingVoice: string;
  micDeniedError: string;
  noSpeechDetected: string;
}

export interface LanguagePack {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  trustedText: string;
  capabilities: CapabilityItem[];
  sectionHeading: string;
  prompts: TeacherPrompt[];
  ctaText: string;
  voiceCaption: string;
  variantB: VariantBContent;
  home: HomeContent;
}

const DEFAULT_VARIANT_B_EN: VariantBContent = {
  heroTitle: 'Your Everyday School Companion',
  heroSubtitle:
    'Ask any school question, just like talking to a trusted friend — get clear answers and practical next steps.',
  trustedText: 'Trusted by 2,000+ Teachers, Principals & BEOs',
  voiceLabel: 'Listen to Saathi',
  voiceListeningHint: 'Speaking · Tap orb to pause',
  voicePausedHint: 'Paused · Tap orb to resume',
  voiceTapHint: 'Tap orb to hear intro',
  voiceScript:
    "Namaste! I'm Saathi, your everyday school friend. Ask me anything about your school or classroom — from quick doubts to building a 30-day improvement plan together.",
  cardsHeading: 'How Saathi helps',
  cardsSubheading: 'Ask freely by voice or text — no judgment, no jargon',
  cards: [
    {
      id: 'knowledge',
      kicker: '01 · Ask Anything',
      title: 'Clear answers without the jargon',
      description:
        'Curious about FLN, NIPUN Bharat, or a classroom idea? Get friendly, trusted answers anytime.',
      example: '"What does foundational literacy mean for Grade 2?"',
    },
    {
      id: 'plan',
      kicker: '02 · Think It Through',
      title: 'A 30-day improvement plan, built together',
      description:
        'Talk through what is happening at school. Saathi asks up to 3 quick questions and maps 5–8 practical steps.',
      example: '"Grade 3–4 attendance dropped during harvest."',
    },
    {
      id: 'field',
      kicker: '03 · Made for You',
      title: 'Zero extra budget. Speaks your language.',
      description:
        'Realistic steps for your staff and schedule — works smoothly in your language, even on low bandwidth.',
      example: 'Voice & text ready · Resume anytime',
    },
  ],
  flowHeading: 'From a quick chat to an improvement plan',
  flowSteps: [
    { step: '01', label: 'Ask', detail: 'Speak or type' },
    { step: '02', label: 'Clarify', detail: 'Up to 3 Qs' },
    { step: '03', label: 'Plan', detail: '30-day goal' },
    { step: '04', label: 'Download', detail: 'PDF or Word' },
  ],
  scenariosHeading: 'Real school scenarios',
  scenariosSubheading: 'Tap a card to see how Saathi helps',
  previewCue: 'Preview',
  selectedCue: 'Selected',
  scenarios: [
    {
      id: 'attendance-harvest',
      category: 'Attendance',
      duration: '30-Day Plan',
      question:
        'Grade 3 & 4 attendance dropped over the last 3 weeks during harvest.',
      outcomeSummary: 'Parent outreach + assembly shoutouts · 7 steps',
      goalLabel: 'Confirmed Goal',
      goalText:
        'Boost Grade 3–4 attendance through supportive family outreach.',
      objectiveLabel: '30-Day Objective',
      objectiveText:
        'Reach 80%+ daily attendance in 30 days via home visits and weekly tracking.',
      actionLabel: 'Week 1 Step',
      actionText:
        'List students with 3+ absences and assign teachers supportive check-ins.',
      sourceText: 'Attendance Recovery Strategies, 2023',
      outputNote: 'PDF & Word ready',
    },
    {
      id: 'fln-nipun',
      category: 'Knowledge',
      duration: 'Cited Guide',
      question:
        'What does foundational literacy actually mean for my school?',
      outcomeSummary: 'Plain-language summary · 3 core pillars',
      goalLabel: 'Topic Summary',
      goalText:
        'Core reading and numeracy skills built in Grades 1–3 for independent learning.',
      objectiveLabel: '3 Key Pillars',
      objectiveText:
        'Oral language, phonological awareness, and print concepts assessed each term.',
      actionLabel: 'Next Step',
      actionText:
        'Start reading circles for lagging students — or turn this into an improvement plan.',
      sourceText: 'NIPUN Bharat Implementation Guide',
      outputNote: 'Switch to planning anytime',
    },
    {
      id: 'register-habit',
      category: 'School Admin',
      duration: '2-Week Plan',
      question:
        'Two teachers are skipping daily attendance registers for whole days.',
      outcomeSummary: '1-on-1 check-in + peer buddy habit · 6 steps',
      goalLabel: 'Confirmed Goal',
      goalText:
        'Ensure consistent daily register entries across all teachers.',
      objectiveLabel: '2-Week Objective',
      objectiveText:
        'Reach 100% register compliance in 2 weeks using daily peer buddy checks.',
      actionLabel: 'Week 1 Step',
      actionText:
        'Hold a supportive 1-on-1 chat and agree to fill registers before Period 1 ends.',
      sourceText: 'School Admin Best Practices, Rajasthan',
      outputNote: '60% steps in Week 1',
    },
    {
      id: 'midday-meal',
      category: 'Operations',
      duration: '4-Week Plan',
      question:
        'Parents say mid-day meals arrive late and quantity feels short.',
      outcomeSummary: 'SHG kitchen schedule + parent check-in · 8 steps',
      goalLabel: 'Confirmed Goal',
      goalText:
        'Serve meals on time in full quantity with clear parent feedback.',
      objectiveLabel: '3-Week Objective',
      objectiveText:
        'Serve meals before 12:30 PM on 90% of days with weekly Friday parent feedback.',
      actionLabel: 'Week 1 Step',
      actionText:
        'Map the SHG cooking timeline and shift prep so meals are ready by 12:15 PM.',
      sourceText: 'Mid-Day Meal Guidelines — MoE, 2022',
      outputNote: 'Includes 2-min daily log',
    },
    {
      id: 'grade5-math',
      category: 'Learning',
      duration: '30-Day Plan',
      question:
        '70% of Grade 5 scored below minimum in Math fractions and word problems.',
      outcomeSummary: '1 clarifying question · Remedial sessions',
      goalLabel: 'Confirmed Goal',
      goalText:
        'Strengthen Grade 5 fractions and word problems before the next assessment.',
      objectiveLabel: '30-Day Objective',
      objectiveText:
        'Help 60% of struggling Grade 5 students improve on class assessments in 30 days.',
      actionLabel: 'Week 1 Step',
      actionText:
        'Group students by gap and run 3 remedial or peer-learning sessions each week.',
      sourceText: 'State Assessment Recovery Toolkit',
      outputNote: 'No filler questions',
    },
  ],
};

const DEFAULT_HOME_EN: HomeContent = {
  loginButton: 'Log in',
  tempBannerPrefix: 'This chat is temporary.',
  tempBannerLink: 'Log in',
  tempBannerSuffix: 'to save chats',
  greeting: "Let's make an impact today!",
  suggestionsHeading: 'Quick start suggestions',
  suggestions: [
    'Start a Student Reading Corner',
    'Help Teachers Learn from Peers',
    'Improve the Morning Assembly',
    'Bring Grade 8 Students Back to Class',
    'Set up a School Language Lab',
    'Get More Parents to Attend Meetings',
    'Do a Classroom Observation',
    'Increase Parent-Teacher Interaction',
  ],
  inputPlaceholder: 'Ask Saathi about your plan...',
  disclaimer: 'Saathi is AI and can make mistakes',
  newChatLabel: 'New chat',
  backToHeroLabel: 'Back to welcome screen',
  speakNow: 'Speak now...',
  secUnit: 'sec',
  convertingVoice: 'Converting your voice to text...',
  micDeniedError: 'Microphone access is blocked. Allow mic permission in browser settings or type below.',
  noSpeechDetected: 'No speech detected. Tap the mic and speak clearly.',
};

function makeFallbackVariantB(overrides?: Partial<VariantBContent>): VariantBContent {
  return {
    ...DEFAULT_VARIANT_B_EN,
    ...overrides,
  };
}

export const LANGUAGE_PACKS: Record<LanguageCode, LanguagePack> = {
  en: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    brandName: 'Saathi',
    heroTitle: 'Your Everyday School Companion',
    heroSubtitle: "I'm here to help you with your everyday teaching challenges.",
    trustedText: "Trusted by 2,000+ teachers & HM's",
    capabilities: [
      {
        id: 'plan',
        badge: 'PLAN',
        title: 'Solve any classroom / school problem',
      },
      {
        id: 'create',
        badge: 'CREATE',
        title: 'Create activities / projects / lesson plans',
      },
      {
        id: 'explain',
        badge: 'EXPLAIN',
        title: 'Explain any complex concepts',
      },
    ],
    sectionHeading: 'What teachers ask Saathi',
    prompts: [
      {
        id: 'attendance',
        question: 'How can I help children come to school regularly?',
      },
      {
        id: 'multigrade',
        question: 'How do I engage mixed-level learners in one classroom?',
      },
      {
        id: 'water-cycle',
        question: 'Create a fun 30-minute activity to teach the water cycle',
      },
      {
        id: 'fractions',
        question: 'How can I explain fractions simply to Grade 4 students?',
      },
    ],
    ctaText: 'Get Started with Saathi',
    voiceCaption:
      "Namaste! I'm Saathi, your everyday school companion. Tap Get Started to explore teaching ideas and classroom plans.",
    variantB: DEFAULT_VARIANT_B_EN,
    home: DEFAULT_HOME_EN,
  },
  hi: {
    code: 'hi',
    label: 'हिन्दी',
    nativeLabel: 'हिन्दी',
    brandName: 'साथी',
    heroTitle: 'आपका रोजमर्रा का स्कूल साथी',
    heroSubtitle: 'मैं आपकी रोजमर्रा की शिक्षण चुनौतियों में आपकी मदद करने के लिए यहाँ हूँ।',
    trustedText: '2,000+ शिक्षकों और प्रधानाध्यापकों द्वारा विश्वसनीय',
    capabilities: [
      {
        id: 'plan',
        badge: 'योजना',
        title: 'कक्षा / स्कूल की किसी भी समस्या का समाधान करें',
      },
      {
        id: 'create',
        badge: 'बनाएँ',
        title: 'गतिविधियाँ / परियोजनाएँ / पाठ योजनाएँ बनाएँ',
      },
      {
        id: 'explain',
        badge: 'समझाएँ',
        title: 'किसी भी जटिल अवधारणा को स्पष्ट करें',
      },
    ],
    sectionHeading: 'शिक्षक साथी से क्या पूछते हैं',
    prompts: [
      {
        id: 'attendance',
        question: 'मैं बच्चों को नियमित रूप से स्कूल आने में कैसे मदद कर सकता हूँ?',
      },
      {
        id: 'multigrade',
        question: 'मैं एक ही कक्षा में अलग-अलग स्तर के विद्यार्थियों को कैसे जोड़ूँ?',
      },
      {
        id: 'water-cycle',
        question: 'जल चक्र सिखाने के लिए 30 मिनट की एक मज़ेदार गतिविधि बनाएँ',
      },
      {
        id: 'fractions',
        question: 'मैं कक्षा 4 के विद्यार्थियों को भिन्नों को सरलता से कैसे समझा सकता हूँ?',
      },
    ],
    ctaText: 'साथी के साथ शुरुआत करें',
    voiceCaption:
      'नमस्ते! मैं साथी हूँ, आपका रोज़मर्रा का स्कूल साथी। कक्षा योजना और शिक्षण विचारों के लिए शुरुआत करें पर टैप करें।',
    variantB: {
      heroTitle: 'आपका रोजमर्रा का स्कूल साथी',
      heroSubtitle:
        'अपने स्कूल से जुड़ा कोई भी सवाल पूछें, बिल्कुल किसी भरोसेमंद दोस्त की तरह — सरल जवाब और आसान अगले कदम पाएँ।',
      trustedText: '2,000+ शिक्षकों, प्रधानाध्यापकों व BEO का विश्वास',
      voiceLabel: 'साथी को सुनें',
      voiceListeningHint: 'बोल रहा है · रोकने के लिए टैप करें',
      voicePausedHint: 'रुका हुआ · सुनने के लिए टैप करें',
      voiceTapHint: 'परिचय सुनने के लिए टैप करें',
      voiceScript:
        'नमस्ते! मैं साथी हूँ, आपका रोज़मर्रा का स्कूल दोस्त। अपने स्कूल या कक्षा से जुड़ा कोई भी सवाल पूछें — छोटे संदेह से लेकर 30 दिन की सुधार योजना बनाने तक।',
      cardsHeading: 'साथी कैसे मदद करता है',
      cardsSubheading: 'बोलकर या लिखकर खुलकर पूछें — बिना किसी झिझक के',
      cards: [
        {
          id: 'knowledge',
          kicker: '01 · बेझिझक पूछें',
          title: 'बिना कठिन शब्दों के साफ जवाब',
          description:
            'बुनियादी साक्षरता, निपुण भारत या कक्षा से जुड़ा कोई विचार हो? कभी भी सरल व विश्वसनीय उत्तर पाएँ।',
          example: '"कक्षा 2 के लिए बुनियादी साक्षरता का क्या अर्थ है?"',
        },
        {
          id: 'plan',
          kicker: '02 · साथ मिलकर सोचें',
          title: 'साथ मिलकर 30-दिन की सुधार योजना बनाएँ',
          description:
            'स्कूल में क्या चल रहा है, साझा करें। साथी 3 छोटे सवाल पूछकर 5–8 व्यावहारिक कदम तैयार करता है।',
          example: '"फसल के समय कक्षा 3–4 की उपस्थिति कम हो गई।"',
        },
        {
          id: 'field',
          kicker: '03 · आपके लिए बना',
          title: 'बिना अतिरिक्त बजट। आपकी भाषा में।',
          description:
            'आपके स्टाफ और समय के अनुरूप कदम — कम नेटवर्क वाले फोन पर भी सहजता से काम करता है।',
          example: 'आवाज़ व टेक्स्ट · कभी भी जारी रखें',
        },
      ],
      flowHeading: 'छोटी बातचीत से सुधार योजना तक',
      flowSteps: [
        { step: '01', label: 'पूछें', detail: 'बोलें या लिखें' },
        { step: '02', label: 'स्पष्ट करें', detail: '3 सवाल तक' },
        { step: '03', label: 'योजना', detail: '30-दिन लक्ष्य' },
        { step: '04', label: 'डाउनलोड', detail: 'PDF या Word' },
      ],
      scenariosHeading: 'स्कूल के वास्तविक उदाहरण',
      scenariosSubheading: 'देखें साथी कैसे मदद करता है — किसी कार्ड पर टैप करें',
      previewCue: 'देखें',
      selectedCue: 'चयनित',
      scenarios: DEFAULT_VARIANT_B_EN.scenarios,
    },
    home: {
      loginButton: 'लॉग इन',
      tempBannerPrefix: 'यह चैट अस्थायी है। चैट सहेजने के लिए',
      tempBannerLink: 'लॉग इन',
      tempBannerSuffix: 'करें',
      greeting: 'आइए आज एक सकारात्मक बदलाव लाएँ!',
      suggestionsHeading: 'त्वरित सुझाव',
      suggestions: [
        'छात्र पठन कोना शुरू करें',
        'शिक्षकों को साथियों से सीखने में मदद करें',
        'प्रातःकालीन सभा को बेहतर बनाएँ',
        'कक्षा 8 के विद्यार्थियों को वापस कक्षा में लाएँ',
        'स्कूल में भाषा प्रयोगशाला स्थापित करें',
        'बैठकों में अधिक अभिभावकों की उपस्थिति बढ़ाएँ',
        'कक्षा का अवलोकन करें',
        'अभिभावक-शिक्षक संवाद बढ़ाएँ',
      ],
      inputPlaceholder: 'अपनी योजना के बारे में साथी से पूछें...',
      disclaimer: 'साथी एक AI है और इससे गलतियाँ हो सकती हैं',
      newChatLabel: 'नई चैट',
      backToHeroLabel: 'स्वागत स्क्रीन पर वापस जाएँ',
      speakNow: 'अब बोलें...',
      secUnit: 'सेकंड',
      convertingVoice: 'आपकी आवाज़ को टेक्स्ट में बदला जा रहा है...',
      micDeniedError: 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें या नीचे लिखें।',
      noSpeechDetected: 'कोई आवाज़ नहीं सुनाई दी। माइक टैप करके फिर से स्पष्ट बोलें।',
    },
  },
  kn: {
    code: 'kn',
    label: 'ಕನ್ನಡ',
    nativeLabel: 'ಕನ್ನಡ',
    brandName: 'ಸಾಥಿ',
    heroTitle: 'ನಿಮ್ಮ ದೈನಂದಿನ ಶಾಲಾ ಒಡನಾಡಿ',
    heroSubtitle: 'ನಿಮ್ಮ ದೈನಂದಿನ ಬೋಧನಾ ಸವಾಲುಗಳೊಂದಿಗೆ ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ನಾನು ಇಲ್ಲಿದ್ದೇನೆ.',
    trustedText: '2,000+ ಶಿಕ್ಷಕರು ಮತ್ತು HM ಗಳಿಂದ ನಂಬಲಾಗಿದೆ',
    capabilities: [
      {
        id: 'plan',
        badge: 'ಯೋಜನೆ',
        title: 'ಯಾವುದೇ ತರಗತಿ / ಶಾಲೆಯ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಿ',
      },
      {
        id: 'create',
        badge: 'ರಚಿಸಿ',
        title: 'ಚಟುವಟಿಕೆಗಳು / ಯೋಜನೆಗಳು / ಪಾಠ ಯೋಜನೆಗಳನ್ನು ರಚಿಸಿ',
      },
      {
        id: 'explain',
        badge: 'ವಿವರಿಸಿ',
        title: 'ಯಾವುದೇ ಸಂಕೀರ್ಣ ಪರಿಕಲ್ಪನೆಗಳನ್ನು ವಿವರಿಸಿ',
      },
    ],
    sectionHeading: 'ಶಿಕ್ಷಕರು ಸಾಥಿಯನ್ನು ಏನು ಕೇಳುತ್ತಾರೆ',
    prompts: [
      {
        id: 'attendance',
        question: 'ಮಕ್ಕಳಿಗೆ ನಿಯಮಿತವಾಗಿ ಶಾಲೆಗೆ ಬರಲು ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?',
      },
      {
        id: 'multigrade',
        question: 'ಒಂದು ತರಗತಿಯಲ್ಲಿ ಮಿಶ್ರ ಮಟ್ಟದ ಕಲಿಯುವವರನ್ನು ನಾನು ಹೇಗೆ ತೊಡಗಿಸಿಕೊಳ್ಳುವುದು?',
      },
      {
        id: 'water-cycle',
        question: 'ನೀರಿನ ಚಕ್ರವನ್ನು ಕಲಿಸಲು ಮೋಜಿನ 30 ನಿಮಿಷಗಳ ಚಟುವಟಿಕೆಯನ್ನು ರಚಿಸಿ',
      },
      {
        id: 'fractions',
        question: '4ನೇ ತರಗತಿ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ನಾನು ಭಿನ್ನರಾಶಿಗಳನ್ನು ಸರಳವಾಗಿ ಹೇಗೆ ವಿವರಿಸಬಹುದು?',
      },
    ],
    ctaText: 'ಸಾಥಿಯೊಂದಿಗೆ ಪ್ರಾರಂಭಿಸಿ',
    voiceCaption:
      'ನಮಸ್ಕಾರ! ನಾನು ಸಾಥಿ, ನಿಮ್ಮ ದೈನಂದಿನ ಶಾಲಾ ಒಡನಾಡಿ. ಬೋಧನಾ ಕಲ್ಪನೆಗಳಿಗಾಗಿ ಪ್ರಾರಂಭಿಸಿ ಟ್ಯಾಪ್ ಮಾಡಿ.',
    variantB: {
      heroTitle: 'ನಿಮ್ಮ ದೈನಂದಿನ ಶಾಲಾ ಒಡನಾಡಿ',
      heroSubtitle:
        'ನಿಮ್ಮ ಶಾಲೆಗೆ ಸಂಬಂಧಿಸಿದ ಯಾವುದೇ ಪ್ರಶ್ನೆಯನ್ನು ಆಪ್ತ ಗೆಳೆಯನಂತೆ ಕೇಳಿ — ಸರಳ ಉತ್ತರ ಮತ್ತು ಮುಂದಿನ ದಾರಿ ಪಡೆಯಿರಿ.',
      trustedText: '2,000+ ಶಿಕ್ಷಕರು, ಮುಖ್ಯೋಪಾಧ್ಯಾಯರು ಮತ್ತು BEO ಗಳ ವಿಶ್ವಾಸ',
      voiceLabel: 'ಸಾಥಿಯನ್ನು ಆಲಿಸಿ',
      voiceListeningHint: 'ಮಾತನಾಡುತ್ತಿದೆ · ವಿರಾಮಕ್ಕೆ ಟ್ಯಾಪ್ ಮಾಡಿ',
      voicePausedHint: 'ವಿರಾಮದಲ್ಲಿದೆ · ಮುಂದುವರಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
      voiceTapHint: 'ಪರಿಚಯ ಕೇಳಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
      voiceScript:
        'ನಮಸ್ಕಾರ! ನಾನು ಸಾಥಿ, ನಿಮ್ಮ ದೈನಂದಿನ ಶಾಲಾ ಗೆಳೆಯ. ನಿಮ್ಮ ಶಾಲೆ ಅಥವಾ ತರಗತಿಗೆ ಸಂಬಂಧಿಸಿದ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ — ಸಣ್ಣ ಸಂದೇಹಗಳಿಂದ ಹಿಡಿದು 30 ದಿನಗಳ ಸುಧಾರಣಾ ಯೋಜನೆ ರೂಪಿಸುವವರೆಗೆ ನಾನು ಜೊತೆಗಿದ್ದೇನೆ.',
      cardsHeading: 'ಸಾಥಿ ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ',
      cardsSubheading: 'ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಮುಕ್ತವಾಗಿ ಕೇಳಿ — ಯಾವುದೇ ಸಂಕೋಚವಿಲ್ಲ',
      cards: [
        {
          id: 'knowledge',
          kicker: '01 · ಏನನ್ನಾದರೂ ಕೇಳಿ',
          title: 'ಸಂಕೀರ್ಣತೆ ಇಲ್ಲದ ಸರಳ ಉತ್ತರಗಳು',
          description:
            'FLN, ನಿಪುಣ್ ಭಾರತ್ ಅಥವಾ ತರಗತಿಯ ಕಲ್ಪನೆಗಳ ಬಗ್ಗೆ ಕುತೂಹಲವಿದೆಯೇ? ಯಾವಾಗ ಬೇಕಾದರೂ ನಂಬಿಕಸ್ತ ಉತ್ತರ ಪಡೆಯಿರಿ.',
          example: '"2ನೇ ತರಗತಿಗೆ ಮೂಲಭೂತ ಸಾಕ್ಷರತೆ ಎಂದರೆ ಏನು?"',
        },
        {
          id: 'plan',
          kicker: '02 · ಜೊತೆಯಾಗಿ ಯೋಚಿಸಿ',
          title: 'ಜೊತೆಯಾಗಿ 30-ದಿನದ ಸುಧಾರಣಾ ಯೋಜನೆ ರೂಪಿಸಿ',
          description:
            'ಶಾಲೆಯಲ್ಲಿ ಏನಾಗುತ್ತಿದೆ ಎಂದು ಹಂಚಿಕೊಳ್ಳಿ. ಸಾಥಿ 3 ಚುಟುಕು ಪ್ರಶ್ನೆ ಕೇಳಿ 5–8 ಸುಲಭ ಹಂತಗಳನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ.',
          example: '"ಕೊಯ್ಲು ಸಮಯದಲ್ಲಿ 3–4ನೇ ತರಗತಿ ಹಾಜರಾತಿ ಕಡಿಮೆಯಾಗಿದೆ."',
        },
        {
          id: 'field',
          kicker: '03 · ನಿಮಗಾಗಿ ಸಿದ್ಧವಾಗಿದೆ',
          title: 'ಹೆಚ್ಚುವರಿ ಬಜೆಟ್ ಬೇಡ. ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿಯೇ.',
          description:
            'ನಿಮ್ಮ ಸಿಬ್ಬಂದಿ ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಹೊಂದುವ ಹಂತಗಳು — ಕಡಿಮೆ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲೂ ಸುಲಭವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.',
          example: 'ಧ್ವನಿ ಮತ್ತು ಪಠ್ಯ · ಯಾವಾಗ ಬೇಕಾದರೂ ಮುಂದುವರಿಸಿ',
        },
      ],
      flowHeading: 'ಸಣ್ಣ ಮಾತಿನಿಂದ ಸುಧಾರಣಾ ಯೋಜನೆಯತ್ತ',
      flowSteps: [
        { step: '01', label: 'ಕೇಳಿ', detail: 'ಹೇಳಿ / ಟೈಪ್' },
        { step: '02', label: 'ಸ್ಪಷ್ಟಪಡಿಸಿ', detail: '3 ಪ್ರಶ್ನೆಗಳು' },
        { step: '03', label: 'ಯೋಜನೆ', detail: '30-ದಿನದ ಗುರಿ' },
        { step: '04', label: 'ಡೌನ್‌ಲೋಡ್', detail: 'PDF / Word' },
      ],
      scenariosHeading: 'ನೈಜ ಶಾಲಾ ಸನ್ನಿವೇಶಗಳು',
      scenariosSubheading: 'ಸಾಥಿ ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ ಎಂದು ನೋಡಲು ಕಾರ್ಡ್ ಟ್ಯಾಪ್ ಮಾಡಿ',
      previewCue: 'ನೋಡಿ',
      selectedCue: 'ಆಯ್ಕೆಯಾಗಿದೆ',
      scenarios: DEFAULT_VARIANT_B_EN.scenarios,
    },
    home: {
      loginButton: 'ಲಾಗ್ ಇನ್',
      tempBannerPrefix: 'ಈ ಚಾಟ್ ತಾತ್ಕಾಲಿಕವಾಗಿದೆ. ಉಳಿಸಲು',
      tempBannerLink: 'ಲಾಗ್ ಇನ್',
      tempBannerSuffix: 'ಮಾಡಿ',
      greeting: 'ಇಂದು ಶಾಲೆಯಲ್ಲಿ ಉತ್ತಮ ಬದಲಾವಣೆ ತರೋಣ!',
      suggestionsHeading: 'ತ್ವರಿತ ಸಲಹೆಗಳು',
      suggestions: [
        'ವಿದ್ಯಾರ್ಥಿ ಓದುವ ಮೂಲೆ ಪ್ರಾರಂಭಿಸಿ',
        'ಶಿಕ್ಷಕರು ಸಹೋದ್ಯೋಗಿಗಳಿಂದ ಕಲಿಯಲು ಸಹಾಯ ಮಾಡಿ',
        'ಬೆಳಗಿನ ಪ್ರಾರ್ಥನಾ ಸಭೆಯನ್ನು ಉತ್ತಮಗೊಳಿಸಿ',
        '8ನೇ ತರಗತಿ ಮಕ್ಕಳನ್ನು ತರಗತಿಗೆ ಮರಳಿ ಕರೆತನ್ನಿ',
        'ಶಾಲಾ ಭಾಷಾ ಪ್ರಯೋಗಾಲಯವನ್ನು ಸ್ಥಾಪಿಸಿ',
        'ಸಭೆಗಳಿಗೆ ಹೆಚ್ಚು ಪೋಷಕರು ಬರುವಂತೆ ಮಾಡಿ',
        'ತರಗತಿ ವೀಕ್ಷಣೆ ನಡೆಸಿ',
        'ಪೋಷಕ-ಶಿಕ್ಷಕ ಸಂವಾದವನ್ನು ಹೆಚ್ಚಿಸಿ',
      ],
      inputPlaceholder: 'ನಿಮ್ಮ ಯೋಜನೆ ಬಗ್ಗೆ ಸಾಥಿಯನ್ನು ಕೇಳಿ...',
      disclaimer: 'ಸಾಥಿ AI ಆಗಿದ್ದು ತಪ್ಪುಗಳನ್ನು ಮಾಡಬಹುದು',
      newChatLabel: 'ಹೊಸ ಚಾಟ್',
      backToHeroLabel: 'ಸ್ವಾಗತ ಪರದೆಗೆ ಹಿಂತಿರುಗಿ',
      speakNow: 'ಈಗ ಮಾತನಾಡಿ...',
      secUnit: 'ಸೆಕೆಂಡ್',
      convertingVoice: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ...',
      micDeniedError: 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      noSpeechDetected: 'ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ ಟ್ಯಾಪ್ ಮಾಡಿ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.',
    },
  },
  ta: {
    code: 'ta',
    label: 'தமிழ்',
    nativeLabel: 'தமிழ்',
    brandName: 'சாத்தி',
    heroTitle: 'உங்கள் தினசரி பள்ளி துணை',
    heroSubtitle: 'உங்கள் அன்றாட கற்பித்தல் சவால்களுக்கு உதவ நான் இங்கே இருக்கிறேன்.',
    trustedText: '2,000+ ஆசிரியர்கள் மற்றும் தலைமையாசிரியர்களால் நம்பப்படுகிறது',
    capabilities: [
      {
        id: 'plan',
        badge: 'திட்டம்',
        title: 'எந்த வகுப்பறை / பள்ளி பிரச்சனையையும் தீர்க்கவும்',
      },
      {
        id: 'create',
        badge: 'உருவாக்கு',
        title: 'செயல்பாடுகள் / திட்டங்கள் / பாடத்திட்டங்களை உருவாக்கவும்',
      },
      {
        id: 'explain',
        badge: 'விளக்கவும்',
        title: 'எந்த சிக்கலான கருத்துகளையும் எளிமையாக விளக்குங்கள்',
      },
    ],
    sectionHeading: 'சாத்தியிடம் ஆசிரியர்கள் என்ன கேட்கிறார்கள்',
    prompts: [
      {
        id: 'attendance',
        question: 'குழந்தைகள் தவறாமல் பள்ளிக்கு வர நான் எப்படி உதவுவது?',
      },
      {
        id: 'multigrade',
        question: 'ஒரு வகுப்பறையில் வெவ்வேறு நிலை மாணவர்களை எவ்வாறு ஈடுபடுத்துவது?',
      },
      {
        id: 'water-cycle',
        question: 'நீர் சுழற்சியை கற்பிக்க 30 நிமிட செயல்பாட்டை உருவாக்கவும்',
      },
      {
        id: 'fractions',
        question: '4ஆம் வகுப்பு மாணவர்களுக்கு பின்னங்களை எவ்வாறு எளிமையாக விளக்குவது?',
      },
    ],
    ctaText: 'சாத்தியுடன் தொடங்கவும்',
    voiceCaption:
      'வணக்கம்! நான் சாத்தி, உங்கள் தினசரி பள்ளி துணை. கற்பித்தல் யோசனைகளைப் பெற தொடங்கவும் என்பதைத் தட்டவும்.',
    variantB: makeFallbackVariantB(),
    home: DEFAULT_HOME_EN,
  },
  mr: {
    code: 'mr',
    label: 'मराठी',
    nativeLabel: 'मराठी',
    brandName: 'साथी',
    heroTitle: 'तुमचा रोजचा शाळेचा सोबती',
    heroSubtitle: 'तुमच्या दैनंदिन शिकवण्याच्या आव्हानांमध्ये तुम्हाला मदत करण्यासाठी मी येथे आहे.',
    trustedText: '2,000+ शिक्षक आणि मुख्याध्यापकांचा विश्वास',
    capabilities: [
      {
        id: 'plan',
        badge: 'योजना',
        title: 'वर्ग / शाळेची कोणतीही समस्या सोडवा',
      },
      {
        id: 'create',
        badge: 'तयार करा',
        title: 'उपक्रम / प्रकल्प / पाठ योजना तयार करा',
      },
      {
        id: 'explain',
        badge: 'स्पष्ट करा',
        title: 'कोणत्याही कठीण संकल्पना सोप्या करून सांगा',
      },
    ],
    sectionHeading: 'शिक्षक साथीला काय विचारतात',
    prompts: [
      {
        id: 'attendance',
        question: 'मुलांना नियमितपणे शाळेत येण्यासाठी मी कशी मदत करू शकतो?',
      },
      {
        id: 'multigrade',
        question: 'मी एकाच वर्गात मिश्र-स्तरीय विद्यार्थ्यांना कसे गुंतवू?',
      },
      {
        id: 'water-cycle',
        question: 'जलचक्र शिकवण्यासाठी 30 मिनिटांचा मजेदार उपक्रम तयार करा',
      },
      {
        id: 'fractions',
        question: 'मी इयत्ता 4 च्या विद्यार्थ्यांना अपूर्णांक सोप्या पद्धतीने कसे समजावून सांगू?',
      },
    ],
    ctaText: 'साथीसोबत सुरुवात करा',
    voiceCaption:
      'नमस्कार! मी साथी, तुमचा रोजचा शाळेचा सोबती. वर्ग उपक्रम आणि अध्यापन मदतीसाठी सुरुवात करा वर टॅप करा.',
    variantB: makeFallbackVariantB(),
    home: DEFAULT_HOME_EN,
  },
  te: {
    code: 'te',
    label: 'తెలుగు',
    nativeLabel: 'తెలుగు',
    brandName: 'సాథీ',
    heroTitle: 'మీ రోజువారీ పాఠశాల సహచరుడు',
    heroSubtitle: 'మీ రోజువారీ బోధనా సవాళ్లలో సహాయం చేయడానికి నేను ఇక్కడ ఉన్నాను.',
    trustedText: '2,000+ ఉపాధ్యాయులు & HMల విశ్వాసం',
    capabilities: [
      {
        id: 'plan',
        badge: 'ప్రణాళిక',
        title: 'ఏదైనా తరగతి / పాఠశాల సమస్యను పరిష్కరించండి',
      },
      {
        id: 'create',
        badge: 'సృష్టించండి',
        title: 'కార్యకలాపాలు / ప్రాజెక్ట్‌లు / పాఠ్య ప్రణాళికలను రూపొందించండి',
      },
      {
        id: 'explain',
        badge: 'వివరించండి',
        title: 'క్లిష్టమైన భావనలను సులభంగా వివరించండి',
      },
    ],
    sectionHeading: 'ఉపాధ్యాయులు సాథీని ఏమి అడుగుతారు',
    prompts: [
      {
        id: 'attendance',
        question: 'పిల్లలు క్రమం తప్పకుండా పాఠశాలకు రావడానికి నేను ఎలా సహాయపడగలను?',
      },
      {
        id: 'multigrade',
        question: 'ఒకే తరగతిలో వివిధ స్థాయి విద్యార్థులను ఎలా భాగస్వామ్యం చేయాలి?',
      },
      {
        id: 'water-cycle',
        question: 'నీటి చక్రాన్ని బోధించడానికి 30 నిమిషాల సరదా కార్యాచరణను సృష్టించండి',
      },
      {
        id: 'fractions',
        question: '4వ తరగతి విద్యార్థులకు భిన్నాలను సులభంగా ఎలా వివరించగలను?',
      },
    ],
    ctaText: 'సాథీతో ప్రారంభించండి',
    voiceCaption:
      'నమస్కారం! నేను సాథీ, మీ రోజువారీ పాఠశాల సహచరుడిని. బోధనా ఆలోచనల కోసం ప్రారంభించండి పై నొక్కండి.',
    variantB: makeFallbackVariantB(),
    home: DEFAULT_HOME_EN,
  },
  bn: {
    code: 'bn',
    label: 'বাংলা',
    nativeLabel: 'বাংলা',
    brandName: 'সাথী',
    heroTitle: 'আপনার প্রতিদিনের স্কুল সঙ্গী',
    heroSubtitle: 'আপনার প্রতিদিনের শিক্ষাদানের চ্যালেঞ্জগুলোতে সাহায্য করতে আমি এখানে আছি।',
    trustedText: '২,০০০+ শিক্ষক ও প্রধান শিক্ষকের আস্থাভাজন',
    capabilities: [
      {
        id: 'plan',
        badge: 'পরিকল্পনা',
        title: 'যেকোনো শ্রেণিকক্ষ / স্কুলের সমস্যা সমাধান করুন',
      },
      {
        id: 'create',
        badge: 'তৈরি করুন',
        title: 'কার্যক্রম / প্রজেক্ট / পাঠ পরিকল্পনা তৈরি করুন',
      },
      {
        id: 'explain',
        badge: 'ব্যাখ্যা করুন',
        title: 'যেকোনো জটিল ধারণা সহজভাবে বোঝান',
      },
    ],
    sectionHeading: 'শিক্ষকরা সাথীকে যা জিজ্ঞাসা করেন',
    prompts: [
      {
        id: 'attendance',
        question: 'শিশুদের নিয়মিত স্কুলে আসতে আমি কীভাবে সাহায্য করতে পারি?',
      },
      {
        id: 'multigrade',
        question: 'একই শ্রেণিকক্ষে বিভিন্ন স্তরের শিক্ষার্থীদের কীভাবে যুক্ত রাখব?',
      },
      {
        id: 'water-cycle',
        question: 'জলচক্র শেখানোর জন্য ৩০ মিনিটের একটি মজার কার্যক্রম তৈরি করুন',
      },
      {
        id: 'fractions',
        question: 'চতুর্থ শ্রেণির শিক্ষার্থীদের ভগ্নাংশ সহজে কীভাবে বোঝাব?',
      },
    ],
    ctaText: 'সাথীর সাথে শুরু করুন',
    voiceCaption:
      'নমস্কার! আমি সাথী, আপনার প্রতিদিনের স্কুল সঙ্গী। শ্রেণিকক্ষের পরিকল্পনা ও আইডিয়া পেতে শুরু করুন-এ ট্যাপ করুন।',
    variantB: makeFallbackVariantB(),
    home: DEFAULT_HOME_EN,
  },
  gu: {
    code: 'gu',
    label: 'ગુજરાતી',
    nativeLabel: 'ગુજરાતી',
    brandName: 'સાથી',
    heroTitle: 'તમારો રોજિંદો શાળા સાથી',
    heroSubtitle: 'તમારા રોજિંદા શિક્ષણના પડકારોમાં મદદ કરવા માટે હું અહીં છું.',
    trustedText: '2,000+ શિક્ષકો અને HM દ્વારા વિશ્વસનીય',
    capabilities: [
      {
        id: 'plan',
        badge: 'આયોજન',
        title: 'કોઈપણ વર્ગખંડ / શાળાની સમસ્યા ઉકેલો',
      },
      {
        id: 'create',
        badge: 'બનાવો',
        title: 'પ્રવૃત્તિઓ / પ્રોજેક્ટ્સ / પાઠ આયોજન બનાવો',
      },
      {
        id: 'explain',
        badge: 'સમજાવો',
        title: 'કોઈપણ જટિલ ખ્યાલો સરળતાથી સમજાવો',
      },
    ],
    sectionHeading: 'શિક્ષકો સાથીને શું પૂછે છે',
    prompts: [
      {
        id: 'attendance',
        question: 'બાળકો નિયમિત શાળાએ આવે તે માટે હું કેવી રીતે મદદ કરી શકું?',
      },
      {
        id: 'multigrade',
        question: 'એક જ વર્ગમાં વિવિધ સ્તરના વિદ્યાર્થીઓને કેવી રીતે જોડવા?',
      },
      {
        id: 'water-cycle',
        question: 'જળચક્ર શીખવવા માટે 30 મિનિટની મજેદાર પ્રવૃત્તિ બનાવો',
      },
      {
        id: 'fractions',
        question: 'ધોરણ 4 ના વિદ્યાર્થીઓને અપૂર્ણાંક સરળ રીતે કેવી રીતે સમજાવવા?',
      },
    ],
    ctaText: 'સાથી સાથે શરૂઆત કરો',
    voiceCaption:
      'નમસ્તે! હું સાથી છું, તમારો રોજિંદો શાળા સાથી. વર્ગખંડના વિચારો માટે શરૂઆત કરો પર ટૅપ કરો.',
    variantB: makeFallbackVariantB(),
    home: DEFAULT_HOME_EN,
  },
};

export const LANGUAGE_LIST: LanguagePack[] = [
  LANGUAGE_PACKS.en,
  LANGUAGE_PACKS.hi,
  LANGUAGE_PACKS.kn,
  LANGUAGE_PACKS.ta,
  LANGUAGE_PACKS.mr,
  LANGUAGE_PACKS.te,
  LANGUAGE_PACKS.bn,
  LANGUAGE_PACKS.gu,
];

const livePackCache = new Map<LanguageCode, LanguagePack>();

export async function fetchGoogleTranslatedPack(code: LanguageCode): Promise<LanguagePack> {
  if (code === 'en') return LANGUAGE_PACKS.en;
  const cached = livePackCache.get(code);
  if (cached) return cached;

  const base = LANGUAGE_PACKS.en;
  const fallback = LANGUAGE_PACKS[code] || base;
  const vbBase = base.variantB;
  const vbFallback = fallback.variantB;

  const textsToTranslate: Record<string, string> = {
    heroTitle: base.heroTitle,
    heroSubtitle: base.heroSubtitle,
    trustedText: base.trustedText,
    capPlanBadge: base.capabilities[0].badge,
    capPlanTitle: base.capabilities[0].title,
    capCreateBadge: base.capabilities[1].badge,
    capCreateTitle: base.capabilities[1].title,
    capExplainBadge: base.capabilities[2].badge,
    capExplainTitle: base.capabilities[2].title,
    sectionHeading: base.sectionHeading,
    prompt0: base.prompts[0].question,
    prompt1: base.prompts[1].question,
    prompt2: base.prompts[2].question,
    prompt3: base.prompts[3].question,
    ctaText: base.ctaText,
    voiceCaption: base.voiceCaption,
    // Variant B fields
    vbHeroTitle: vbBase.heroTitle,
    vbHeroSubtitle: vbBase.heroSubtitle,
    vbTrustedText: vbBase.trustedText,
    vbVoiceLabel: vbBase.voiceLabel,
    vbVoiceListeningHint: vbBase.voiceListeningHint,
    vbVoicePausedHint: vbBase.voicePausedHint,
    vbVoiceTapHint: vbBase.voiceTapHint,
    vbVoiceScript: vbBase.voiceScript,
    vbCardsHeading: vbBase.cardsHeading,
    vbCardsSubheading: vbBase.cardsSubheading,
    vbFlowHeading: vbBase.flowHeading,
    vbScenariosHeading: vbBase.scenariosHeading,
    vbScenariosSubheading: vbBase.scenariosSubheading,
    vbPreviewCue: vbBase.previewCue,
    vbSelectedCue: vbBase.selectedCue,
    homeLogin: base.home.loginButton,
    homeTempPrefix: base.home.tempBannerPrefix,
    homeTempLink: base.home.tempBannerLink,
    homeTempSuffix: base.home.tempBannerSuffix,
    homeGreeting: base.home.greeting,
    homeSuggHeading: base.home.suggestionsHeading,
    homePlaceholder: base.home.inputPlaceholder,
    homeDisclaimer: base.home.disclaimer,
    homeNewChat: base.home.newChatLabel,
    homeBackHero: base.home.backToHeroLabel,
    homeSpeakNow: base.home.speakNow,
    homeSecUnit: base.home.secUnit,
    homeConvertingVoice: base.home.convertingVoice,
    homeMicDenied: base.home.micDeniedError,
    homeNoSpeech: base.home.noSpeechDetected,
  };

  base.home.suggestions.forEach((s, idx) => {
    textsToTranslate[`homeSugg${idx}`] = s;
  });

  vbBase.cards.forEach((c, idx) => {
    textsToTranslate[`vbCard${idx}Kicker`] = c.kicker;
    textsToTranslate[`vbCard${idx}Title`] = c.title;
    textsToTranslate[`vbCard${idx}Desc`] = c.description;
    textsToTranslate[`vbCard${idx}Example`] = c.example;
  });

  vbBase.flowSteps.forEach((s, idx) => {
    textsToTranslate[`vbStep${idx}Label`] = s.label;
    textsToTranslate[`vbStep${idx}Detail`] = s.detail;
  });

  vbBase.scenarios.forEach((sc, idx) => {
    textsToTranslate[`vbSc${idx}Category`] = sc.category;
    textsToTranslate[`vbSc${idx}Duration`] = sc.duration;
    textsToTranslate[`vbSc${idx}Question`] = sc.question;
    textsToTranslate[`vbSc${idx}Outcome`] = sc.outcomeSummary;
    textsToTranslate[`vbSc${idx}GoalLabel`] = sc.goalLabel;
    textsToTranslate[`vbSc${idx}GoalText`] = sc.goalText;
    textsToTranslate[`vbSc${idx}ObjLabel`] = sc.objectiveLabel;
    textsToTranslate[`vbSc${idx}ObjText`] = sc.objectiveText;
    textsToTranslate[`vbSc${idx}ActLabel`] = sc.actionLabel;
    textsToTranslate[`vbSc${idx}ActText`] = sc.actionText;
    textsToTranslate[`vbSc${idx}Source`] = sc.sourceText;
    textsToTranslate[`vbSc${idx}Note`] = sc.outputNote;
  });

  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetLang: code, texts: textsToTranslate }),
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      translations?: Record<string, string>;
      engine?: string;
    };
    const t = data.translations;
    if (!t) return fallback;

    const useCuratedBase = code === 'hi' || code === 'kn';

    const translatedPack: LanguagePack = {
      code,
      label: fallback.label,
      nativeLabel: fallback.nativeLabel,
      brandName: fallback.brandName,
      heroTitle: t.heroTitle || fallback.heroTitle,
      heroSubtitle: t.heroSubtitle || fallback.heroSubtitle,
      trustedText: t.trustedText || fallback.trustedText,
      capabilities: [
        {
          id: 'plan',
          badge: t.capPlanBadge || fallback.capabilities[0].badge,
          title: t.capPlanTitle || fallback.capabilities[0].title,
        },
        {
          id: 'create',
          badge: t.capCreateBadge || fallback.capabilities[1].badge,
          title: t.capCreateTitle || fallback.capabilities[1].title,
        },
        {
          id: 'explain',
          badge: t.capExplainBadge || fallback.capabilities[2].badge,
          title: t.capExplainTitle || fallback.capabilities[2].title,
        },
      ],
      sectionHeading: t.sectionHeading || fallback.sectionHeading,
      prompts: [
        { id: 'attendance', question: t.prompt0 || fallback.prompts[0].question },
        { id: 'multigrade', question: t.prompt1 || fallback.prompts[1].question },
        { id: 'water-cycle', question: t.prompt2 || fallback.prompts[2].question },
        { id: 'fractions', question: t.prompt3 || fallback.prompts[3].question },
      ],
      ctaText: t.ctaText || fallback.ctaText,
      voiceCaption: t.voiceCaption || fallback.voiceCaption,
      variantB: {
        heroTitle: useCuratedBase ? vbFallback.heroTitle : t.vbHeroTitle || vbFallback.heroTitle,
        heroSubtitle: useCuratedBase
          ? vbFallback.heroSubtitle
          : t.vbHeroSubtitle || vbFallback.heroSubtitle,
        trustedText: useCuratedBase
          ? vbFallback.trustedText
          : t.vbTrustedText || vbFallback.trustedText,
        voiceLabel: useCuratedBase ? vbFallback.voiceLabel : t.vbVoiceLabel || vbFallback.voiceLabel,
        voiceListeningHint: useCuratedBase
          ? vbFallback.voiceListeningHint
          : t.vbVoiceListeningHint || vbFallback.voiceListeningHint,
        voicePausedHint: useCuratedBase
          ? vbFallback.voicePausedHint
          : t.vbVoicePausedHint || vbFallback.voicePausedHint,
        voiceTapHint: useCuratedBase
          ? vbFallback.voiceTapHint
          : t.vbVoiceTapHint || vbFallback.voiceTapHint,
        voiceScript: useCuratedBase
          ? vbFallback.voiceScript
          : t.vbVoiceScript || vbFallback.voiceScript,
        cardsHeading: useCuratedBase
          ? vbFallback.cardsHeading
          : t.vbCardsHeading || vbFallback.cardsHeading,
        cardsSubheading: useCuratedBase
          ? vbFallback.cardsSubheading
          : t.vbCardsSubheading || vbFallback.cardsSubheading,
        cards: vbBase.cards.map((c, idx) => ({
          id: c.id,
          kicker: useCuratedBase
            ? vbFallback.cards[idx].kicker
            : t[`vbCard${idx}Kicker`] || vbFallback.cards[idx].kicker,
          title: useCuratedBase
            ? vbFallback.cards[idx].title
            : t[`vbCard${idx}Title`] || vbFallback.cards[idx].title,
          description: useCuratedBase
            ? vbFallback.cards[idx].description
            : t[`vbCard${idx}Desc`] || vbFallback.cards[idx].description,
          example: useCuratedBase
            ? vbFallback.cards[idx].example
            : t[`vbCard${idx}Example`] || vbFallback.cards[idx].example,
        })),
        flowHeading: useCuratedBase
          ? vbFallback.flowHeading
          : t.vbFlowHeading || vbFallback.flowHeading,
        flowSteps: vbBase.flowSteps.map((s, idx) => ({
          step: s.step,
          label: useCuratedBase
            ? vbFallback.flowSteps[idx].label
            : t[`vbStep${idx}Label`] || vbFallback.flowSteps[idx].label,
          detail: useCuratedBase
            ? vbFallback.flowSteps[idx].detail
            : t[`vbStep${idx}Detail`] || vbFallback.flowSteps[idx].detail,
        })),
        scenariosHeading: useCuratedBase
          ? vbFallback.scenariosHeading
          : t.vbScenariosHeading || vbFallback.scenariosHeading,
        scenariosSubheading: useCuratedBase
          ? vbFallback.scenariosSubheading
          : t.vbScenariosSubheading || vbFallback.scenariosSubheading,
        previewCue: useCuratedBase
          ? vbFallback.previewCue
          : t.vbPreviewCue || vbFallback.previewCue,
        selectedCue: useCuratedBase
          ? vbFallback.selectedCue
          : t.vbSelectedCue || vbFallback.selectedCue,
        scenarios: vbBase.scenarios.map((sc, idx) => ({
          id: sc.id,
          category: t[`vbSc${idx}Category`] || vbFallback.scenarios[idx].category,
          duration: t[`vbSc${idx}Duration`] || vbFallback.scenarios[idx].duration,
          question: t[`vbSc${idx}Question`] || vbFallback.scenarios[idx].question,
          outcomeSummary: t[`vbSc${idx}Outcome`] || vbFallback.scenarios[idx].outcomeSummary,
          goalLabel: t[`vbSc${idx}GoalLabel`] || vbFallback.scenarios[idx].goalLabel,
          goalText: t[`vbSc${idx}GoalText`] || vbFallback.scenarios[idx].goalText,
          objectiveLabel: t[`vbSc${idx}ObjLabel`] || vbFallback.scenarios[idx].objectiveLabel,
          objectiveText: t[`vbSc${idx}ObjText`] || vbFallback.scenarios[idx].objectiveText,
          actionLabel: t[`vbSc${idx}ActLabel`] || vbFallback.scenarios[idx].actionLabel,
          actionText: t[`vbSc${idx}ActText`] || vbFallback.scenarios[idx].actionText,
          sourceText: t[`vbSc${idx}Source`] || vbFallback.scenarios[idx].sourceText,
          outputNote: t[`vbSc${idx}Note`] || vbFallback.scenarios[idx].outputNote,
        })),
      },
      home: {
        loginButton: useCuratedBase ? fallback.home.loginButton : t.homeLogin || fallback.home.loginButton,
        tempBannerPrefix: useCuratedBase
          ? fallback.home.tempBannerPrefix
          : t.homeTempPrefix || fallback.home.tempBannerPrefix,
        tempBannerLink: useCuratedBase
          ? fallback.home.tempBannerLink
          : t.homeTempLink || fallback.home.tempBannerLink,
        tempBannerSuffix: useCuratedBase
          ? fallback.home.tempBannerSuffix
          : t.homeTempSuffix || fallback.home.tempBannerSuffix,
        greeting: useCuratedBase ? fallback.home.greeting : t.homeGreeting || fallback.home.greeting,
        suggestionsHeading: useCuratedBase
          ? fallback.home.suggestionsHeading
          : t.homeSuggHeading || fallback.home.suggestionsHeading,
        suggestions: base.home.suggestions.map((_s, idx) =>
          useCuratedBase
            ? fallback.home.suggestions[idx]
            : t[`homeSugg${idx}`] || fallback.home.suggestions[idx]
        ),
        inputPlaceholder: useCuratedBase
          ? fallback.home.inputPlaceholder
          : t.homePlaceholder || fallback.home.inputPlaceholder,
        disclaimer: useCuratedBase ? fallback.home.disclaimer : t.homeDisclaimer || fallback.home.disclaimer,
        newChatLabel: useCuratedBase ? fallback.home.newChatLabel : t.homeNewChat || fallback.home.newChatLabel,
        backToHeroLabel: useCuratedBase ? fallback.home.backToHeroLabel : t.homeBackHero || fallback.home.backToHeroLabel,
        speakNow: useCuratedBase ? fallback.home.speakNow : t.homeSpeakNow || fallback.home.speakNow,
        secUnit: useCuratedBase ? fallback.home.secUnit : t.homeSecUnit || fallback.home.secUnit,
        convertingVoice: useCuratedBase
          ? fallback.home.convertingVoice
          : t.homeConvertingVoice || fallback.home.convertingVoice,
        micDeniedError: useCuratedBase
          ? fallback.home.micDeniedError
          : t.homeMicDenied || fallback.home.micDeniedError,
        noSpeechDetected: useCuratedBase
          ? fallback.home.noSpeechDetected
          : t.homeNoSpeech || fallback.home.noSpeechDetected,
      },
    };

    livePackCache.set(code, translatedPack);
    return translatedPack;
  } catch {
    return fallback;
  }
}
