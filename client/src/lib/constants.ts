import type { LifeStage } from './types';

type L = { en: string; hi: string };

export const SYMPTOM_LABELS: Record<string, L & { emoji: string }> = {
  cramps: { en: 'Cramps', hi: 'ऐंठन', emoji: '🌀' },
  bloating: { en: 'Bloating', hi: 'पेट फूलना', emoji: '🎈' },
  headache: { en: 'Headache', hi: 'सिरदर्द', emoji: '🤕' },
  back_pain: { en: 'Back pain', hi: 'कमर दर्द', emoji: '🔙' },
  breast_tenderness: { en: 'Breast tenderness', hi: 'स्तनों में दर्द', emoji: '💗' },
  acne: { en: 'Acne', hi: 'मुँहासे', emoji: '✨' },
  fatigue: { en: 'Fatigue', hi: 'थकान', emoji: '😮‍💨' },
  nausea: { en: 'Nausea', hi: 'जी मिचलाना', emoji: '🤢' },
  cravings: { en: 'Cravings', hi: 'खाने की तलब', emoji: '🍫' },
  hot_flash: { en: 'Hot flashes', hi: 'हॉट फ़्लैश', emoji: '🔥' },
  night_sweats: { en: 'Night sweats', hi: 'रात को पसीना', emoji: '💦' },
  brain_fog: { en: 'Brain fog', hi: 'भूलने की समस्या', emoji: '🌫️' },
  joint_pain: { en: 'Joint pain', hi: 'जोड़ों में दर्द', emoji: '🦴' },
  vaginal_dryness: { en: 'Vaginal dryness', hi: 'योनि सूखापन', emoji: '🌵' },
  anxiety: { en: 'Anxiety', hi: 'घबराहट', emoji: '😟' },
  irritability: { en: 'Irritability', hi: 'चिड़चिड़ापन', emoji: '😤' },
  low_mood: { en: 'Low mood', hi: 'उदासी', emoji: '🌧️' },
  insomnia: { en: 'Insomnia', hi: 'अनिद्रा', emoji: '🌙' },
  hair_fall: { en: 'Hair fall', hi: 'बाल झड़ना', emoji: '💇' },
  excess_hair: { en: 'Excess hair', hi: 'अधिक बाल', emoji: '🪒' },
};

const BASE = ['cramps', 'bloating', 'headache', 'back_pain', 'fatigue', 'acne', 'cravings', 'breast_tenderness', 'anxiety', 'irritability', 'low_mood', 'insomnia'];
export const SYMPTOMS_BY_STAGE: Record<LifeStage, string[]> = {
  PRE_MENARCHE: ['headache', 'fatigue', 'acne', 'anxiety', 'low_mood', 'breast_tenderness'],
  MENSTRUATING: BASE,
  TRYING_TO_CONCEIVE: [...BASE, 'nausea'],
  PREGNANT_POSTPARTUM: ['nausea', 'fatigue', 'back_pain', 'headache', 'anxiety', 'low_mood', 'insomnia', 'bloating', 'breast_tenderness'],
  PERIMENOPAUSE: ['hot_flash', 'night_sweats', 'insomnia', 'brain_fog', 'joint_pain', 'anxiety', 'irritability', 'low_mood', 'fatigue', 'headache', 'cramps', 'bloating', 'vaginal_dryness', 'hair_fall'],
  MENOPAUSE: ['hot_flash', 'night_sweats', 'insomnia', 'brain_fog', 'joint_pain', 'vaginal_dryness', 'anxiety', 'low_mood', 'fatigue', 'hair_fall'],
  SUPPORTER: BASE,
};
export const PCOS_EXTRA = ['excess_hair', 'hair_fall', 'acne'];

export const STAGES: { id: LifeStage; en: string; hi: string; descEn: string; descHi: string; emoji: string }[] = [
  { id: 'PRE_MENARCHE', en: 'First period on the way', hi: 'पहला पीरियड आने वाला है', descEn: 'For girls preparing for their first period', descHi: 'पहले पीरियड की तैयारी कर रही लड़कियों के लिए', emoji: '🌱' },
  { id: 'MENSTRUATING', en: 'I get periods', hi: 'मुझे पीरियड आते हैं', descEn: 'Track cycles, symptoms & PMS', descHi: 'चक्र, लक्षण और PMS ट्रैक करें', emoji: '🌸' },
  { id: 'TRYING_TO_CONCEIVE', en: 'Trying to conceive', hi: 'गर्भधारण की कोशिश', descEn: 'Fertile window & preparation', descHi: 'फ़र्टाइल विंडो और तैयारी', emoji: '🌼' },
  { id: 'PREGNANT_POSTPARTUM', en: 'Pregnant or new mother', hi: 'गर्भवती या नई माँ', descEn: 'Support through pregnancy & after', descHi: 'गर्भावस्था और उसके बाद सहायता', emoji: '🤱' },
  { id: 'PERIMENOPAUSE', en: 'Perimenopause', hi: 'पेरीमेनोपॉज़', descEn: 'Periods changing, hot flashes, 40s+', descHi: 'पीरियड बदल रहे, हॉट फ़्लैश, 40+', emoji: '🌻' },
  { id: 'MENOPAUSE', en: 'Menopause & after', hi: 'मेनोपॉज़ और उसके बाद', descEn: '12+ months without a period', descHi: '12+ महीने से पीरियड नहीं', emoji: '🌞' },
  { id: 'SUPPORTER', en: 'I\'m a supporter', hi: 'मैं साथी हूँ', descEn: 'Parent, partner, brother, teacher', descHi: 'माता-पिता, साथी, भाई, शिक्षक', emoji: '🤝' },
];
export const stageLabel = (s: string | undefined | null, lang: 'en' | 'hi') => STAGES.find((x) => x.id === s)?.[lang] ?? s ?? '';

export const CONDITIONS: { id: string; en: string; hi: string }[] = [
  { id: 'PCOS', en: 'PCOS / PCOD', hi: 'PCOS / PCOD' },
  { id: 'ENDOMETRIOSIS', en: 'Endometriosis', hi: 'एंडोमेट्रियोसिस' },
  { id: 'THYROID', en: 'Thyroid', hi: 'थायरॉइड' },
  { id: 'ANAEMIA', en: 'Anaemia', hi: 'एनीमिया' },
  { id: 'FIBROIDS', en: 'Fibroids', hi: 'फ़ाइब्रॉइड' },
  { id: 'DIABETES', en: 'Diabetes', hi: 'डायबिटीज़' },
  { id: 'PMDD', en: 'PMDD', hi: 'PMDD' },
];

export const MOODS: { id: string; en: string; hi: string; emoji: string }[] = [
  { id: 'HAPPY', en: 'Happy', hi: 'ख़ुश', emoji: '😊' },
  { id: 'CALM', en: 'Calm', hi: 'शांत', emoji: '😌' },
  { id: 'ENERGETIC', en: 'Energetic', hi: 'ऊर्जावान', emoji: '⚡' },
  { id: 'TIRED', en: 'Tired', hi: 'थकी', emoji: '😴' },
  { id: 'ANXIOUS', en: 'Anxious', hi: 'घबराई', emoji: '😰' },
  { id: 'IRRITABLE', en: 'Irritable', hi: 'चिड़चिड़ी', emoji: '😠' },
  { id: 'SAD', en: 'Sad', hi: 'उदास', emoji: '😢' },
  { id: 'SENSITIVE', en: 'Sensitive', hi: 'भावुक', emoji: '🥺' },
];

export const FLOWS: { id: string; en: string; hi: string; drops: number }[] = [
  { id: 'NONE', en: 'None', hi: 'नहीं', drops: 0 },
  { id: 'SPOTTING', en: 'Spotting', hi: 'धब्बे', drops: 1 },
  { id: 'LIGHT', en: 'Light', hi: 'हल्का', drops: 1 },
  { id: 'MEDIUM', en: 'Medium', hi: 'मध्यम', drops: 2 },
  { id: 'HEAVY', en: 'Heavy', hi: 'भारी', drops: 3 },
];

export const FACILITY_TYPES: Record<string, L & { color: string }> = {
  PHC: { en: 'Primary Health Centre', hi: 'प्राथमिक स्वास्थ्य केंद्र', color: '#0F766E' },
  CHC: { en: 'Community Health Centre', hi: 'सामुदायिक स्वास्थ्य केंद्र', color: '#137269' },
  DISTRICT_HOSPITAL: { en: 'District Hospital', hi: 'ज़िला अस्पताल', color: '#0369A1' },
  HOSPITAL: { en: 'Hospital', hi: 'अस्पताल', color: '#0369A1' },
  CLINIC: { en: 'Clinic', hi: 'क्लिनिक', color: '#7C3AED' },
  PHARMACY: { en: 'Pharmacy', hi: 'दवा दुकान', color: '#15803D' },
  JAN_AUSHADHI: { en: 'Jan Aushadhi (₹1 pads)', hi: 'जन औषधि (₹1 पैड)', color: '#C2410C' },
  PAD_BANK: { en: 'Pad Bank (free pads)', hi: 'पैड बैंक (मुफ़्त पैड)', color: '#DB2777' },
  ANGANWADI: { en: 'Anganwadi', hi: 'आंगनवाड़ी', color: '#B45309' },
};

export const EVENT_TYPES: Record<string, L & { emoji: string }> = {
  PAD_DRIVE: { en: 'Pad Drive', hi: 'पैड वितरण', emoji: '📦' },
  SCHOOL_SESSION: { en: 'School Session', hi: 'स्कूल सत्र', emoji: '🏫' },
  HEALTH_CAMP: { en: 'Health Camp', hi: 'स्वास्थ्य शिविर', emoji: '🩺' },
  AWARENESS_WALK: { en: 'Awareness Walk', hi: 'जागरूकता यात्रा', emoji: '🚶‍♀️' },
  WEBINAR: { en: 'Webinar', hi: 'वेबिनार', emoji: '💻' },
};

export const SPECIALIZATIONS: Record<string, L> = {
  Gynaecologist: { en: 'Gynaecologist', hi: 'स्त्री रोग विशेषज्ञ' },
  Endocrinologist: { en: 'Endocrinologist', hi: 'एंडोक्राइनोलॉजिस्ट' },
  Psychologist: { en: 'Psychologist', hi: 'मनोवैज्ञानिक' },
  Nutritionist: { en: 'Nutritionist', hi: 'पोषण विशेषज्ञ' },
  'General Physician': { en: 'General Physician', hi: 'सामान्य चिकित्सक' },
  Paediatrician: { en: 'Paediatrician', hi: 'बाल रोग विशेषज्ञ' },
};

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman & Nicobar', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu', 'Lakshadweep',
];

export const PHASE_INFO: Record<string, L & { color: string; tipEn: string; tipHi: string }> = {
  menstrual: { en: 'Period', hi: 'पीरियड', color: '#DB2777', tipEn: 'Rest, stay warm and hydrated. Iron-rich foods help replenish.', tipHi: 'आराम करें, गर्म और हाइड्रेटेड रहें। आयरन वाला भोजन भरपाई में मदद करता है।' },
  follicular: { en: 'Follicular', hi: 'फ़ॉलिक्युलर', color: '#0F766E', tipEn: 'Energy often rises — a great time for new goals and harder workouts.', tipHi: 'ऊर्जा अक्सर बढ़ती है — नए लक्ष्यों और ज़्यादा व्यायाम का अच्छा समय।' },
  ovulation: { en: 'Ovulation', hi: 'ओव्यूलेशन', color: '#E8941F', tipEn: 'Your most fertile days. You may notice clear, stretchy discharge.', tipHi: 'सबसे फ़र्टाइल दिन। साफ़, खिंचने वाला डिस्चार्ज दिख सकता है।' },
  luteal: { en: 'Luteal (PMS)', hi: 'ल्यूटियल (PMS)', color: '#7C3AED', tipEn: 'Be gentle with yourself. Less salt & sugar can ease bloating and mood swings.', tipHi: 'ख़ुद के प्रति नरम रहें। कम नमक-चीनी से पेट फूलना और मूड बदलाव कम होते हैं।' },
  unknown: { en: 'Tracking', hi: 'ट्रैकिंग', color: '#6F655C', tipEn: 'Log your period to see your cycle phases.', tipHi: 'चक्र के चरण देखने के लिए अपना पीरियड दर्ज करें।' },
};

// ─────────── Date helpers (calendar days in local time) ───────────
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function addDaysISO(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return isoOf(new Date(y, m - 1, d + n));
}
export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000);
}
export function fmtDate(iso: string | Date, lang: 'en' | 'hi', opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
  const d = typeof iso === 'string' ? (iso.length === 10 ? new Date(`${iso}T00:00:00`) : new Date(iso)) : iso;
  return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', opts);
}
export function fmtDateTime(iso: string, lang: 'en' | 'hi'): string {
  return new Date(iso).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}
export function timeAgo(iso: string, lang: 'en' | 'hi'): string {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  const rtf = new Intl.RelativeTimeFormat(lang === 'hi' ? 'hi' : 'en', { numeric: 'auto' });
  if (s < 60) return rtf.format(-s, 'second');
  if (s < 3600) return rtf.format(-Math.round(s / 60), 'minute');
  if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
  if (s < 86400 * 30) return rtf.format(-Math.round(s / 86400), 'day');
  return fmtDate(iso, lang, { day: 'numeric', month: 'short', year: 'numeric' });
}
