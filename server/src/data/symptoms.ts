/** Canonical symptom keys tracked in DailyLog.symptoms (0–5 intensity). Labels live in the client i18n files. */
export const SYMPTOMS = [
  'cramps',
  'bloating',
  'headache',
  'back_pain',
  'breast_tenderness',
  'acne',
  'fatigue',
  'nausea',
  'cravings',
  'hot_flash',
  'night_sweats',
  'brain_fog',
  'joint_pain',
  'vaginal_dryness',
  'anxiety',
  'irritability',
  'low_mood',
  'insomnia',
  'hair_fall',
  'excess_hair',
] as const;

export type SymptomKey = (typeof SYMPTOMS)[number];

export const SYMPTOM_LABEL: Record<SymptomKey, string> = {
  cramps: 'Cramps',
  bloating: 'Bloating',
  headache: 'Headache',
  back_pain: 'Back pain',
  breast_tenderness: 'Breast tenderness',
  acne: 'Acne',
  fatigue: 'Fatigue',
  nausea: 'Nausea',
  cravings: 'Cravings',
  hot_flash: 'Hot flashes',
  night_sweats: 'Night sweats',
  brain_fog: 'Brain fog',
  joint_pain: 'Joint pain',
  vaginal_dryness: 'Vaginal dryness',
  anxiety: 'Anxiety',
  irritability: 'Irritability',
  low_mood: 'Low mood',
  insomnia: 'Insomnia',
  hair_fall: 'Hair fall',
  excess_hair: 'Excess hair growth',
};

/** Tips keyed by symptom, used by the insights engine (EN / HI). */
export const SYMPTOM_TIPS: Partial<Record<SymptomKey, { en: string; hi: string }>> = {
  cramps: {
    en: 'Cramps have been strong lately. A hot-water bottle for 15 minutes plus the Cramp Relief yoga flow can ease prostaglandin pain. If painkillers don\'t help, please see a gynaecologist.',
    hi: 'हाल में ऐंठन तेज़ रही है। 15 मिनट गर्म पानी की बोतल से सिकाई और Cramp Relief योग दर्द कम कर सकते हैं। दवा से आराम न मिले तो स्त्री रोग विशेषज्ञ से मिलें।',
  },
  bloating: {
    en: 'Bloating is showing up often. Cut down salt and packaged snacks in the week before your period, and try ajwain or saunf water after meals.',
    hi: 'पेट फूलना बार-बार हो रहा है। पीरियड से पहले के हफ़्ते में नमक और पैकेट वाले स्नैक्स कम करें, खाने के बाद अजवाइन या सौंफ का पानी लें।',
  },
  hot_flash: {
    en: 'Hot flashes are frequent. Keep a damp cloth and cool saunf or coriander water nearby, and avoid hot chai on an empty stomach.',
    hi: 'हॉट फ़्लैश बार-बार हो रहे हैं। गीला कपड़ा और ठंडा सौंफ या धनिया पानी पास रखें, ख़ाली पेट गर्म चाय से बचें।',
  },
  anxiety: {
    en: 'Anxiety has been high. Hormone dips can trigger it. The 5-4-3-2-1 grounding exercise in Quick Relief takes just 2 minutes.',
    hi: 'घबराहट ज़्यादा रही है। हार्मोन में गिरावट इसकी वजह हो सकती है। Quick Relief में 5-4-3-2-1 ग्राउंडिंग सिर्फ़ 2 मिनट लेती है।',
  },
  fatigue: {
    en: 'Fatigue keeps coming up. Add iron-rich foods (palak, gur, chana, ragi) with vitamin C, and consider a haemoglobin test.',
    hi: 'थकान बनी हुई है। विटामिन C के साथ आयरन वाला भोजन (पालक, गुड़, चना, रागी) लें, और हीमोग्लोबिन टेस्ट करवाने पर विचार करें।',
  },
  low_mood: {
    en: 'Your mood has been low. Gentle movement, sunlight and talking to someone help. If it lasts beyond 2 weeks, Tele-MANAS (14416) is free and confidential.',
    hi: 'मूड उदास रहा है। हल्का व्यायाम, धूप और किसी से बात करना मदद करता है। 2 हफ़्ते से ज़्यादा रहे तो टेली-मानस (14416) मुफ़्त और गोपनीय है।',
  },
  insomnia: {
    en: 'Sleep has been difficult. Try screens off 45 minutes before bed and the Body Scan for Sleep in Mindfulness.',
    hi: 'नींद में कठिनाई रही है। सोने से 45 मिनट पहले स्क्रीन बंद करें और Mindfulness में Body Scan for Sleep आज़माएँ।',
  },
  headache: {
    en: 'Headaches are frequent. Stay hydrated (8+ glasses), keep regular meals, and note whether they cluster just before your period.',
    hi: 'सिरदर्द बार-बार हो रहा है। पानी भरपूर पिएँ (8+ गिलास), समय पर खाना खाएँ, और देखें कि क्या ये पीरियड से ठीक पहले होते हैं।',
  },
  acne: {
    en: 'Acne flares are being logged. Cycle-related acne is common; persistent acne with irregular periods is worth checking for PCOS.',
    hi: 'मुँहासे बढ़ रहे हैं। चक्र से जुड़े मुँहासे आम हैं; अनियमित पीरियड के साथ लगातार मुँहासे हों तो PCOS की जाँच कराएँ।',
  },
  joint_pain: {
    en: 'Joint aches are noted. Calcium (ragi, curd, til), morning sunlight for vitamin D, and gentle yoga support bones and joints.',
    hi: 'जोड़ों में दर्द दर्ज है। कैल्शियम (रागी, दही, तिल), विटामिन D के लिए सुबह की धूप और हल्का योग हड्डियों-जोड़ों को सहारा देते हैं।',
  },
};
