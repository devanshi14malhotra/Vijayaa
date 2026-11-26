export type Role = 'USER' | 'DOCTOR' | 'ASHA' | 'VOLUNTEER' | 'ADMIN';
export type Lang = 'en' | 'hi';
export type LifeStage = 'PRE_MENARCHE' | 'MENSTRUATING' | 'TRYING_TO_CONCEIVE' | 'PREGNANT_POSTPARTUM' | 'PERIMENOPAUSE' | 'MENOPAUSE' | 'SUPPORTER';
export type AreaType = 'URBAN' | 'RURAL' | 'UNKNOWN';

export interface Profile {
  age: number | null;
  gender: string | null;
  lifeStage: LifeStage;
  conditions: string[] | null;
  cycleLength: number;
  periodLength: number;
  state: string | null;
  district: string | null;
  city: string | null;
  pincode: string | null;
  lat: number | null;
  lng: number | null;
  areaType: AreaType;
  goals: string[] | null;
  dmOptIn: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
  language: Lang;
  lowDataMode: boolean;
  avatarColor: string;
  alias: string;
  verified: boolean;
  onboarded: boolean;
  createdAt: string;
  profile: Profile | null;
  doctorProfile: { id: string; specialization: string } | null;
  ashaProfile: { id: string; district: string; state: string } | null;
}

export type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal' | 'unknown';

export interface Prediction {
  hasData: boolean;
  avgCycleLength: number;
  avgPeriodLength: number;
  cycleLengths: number[];
  variability: number;
  regularity: 'regular' | 'somewhat_irregular' | 'irregular' | 'insufficient_data';
  lastPeriodStart: string | null;
  currentCycleDay: number | null;
  phase: Phase;
  nextPeriodStart: string | null;
  nextPeriodEnd: string | null;
  daysUntilNextPeriod: number | null;
  lateByDays: number;
  ovulationDate: string | null;
  fertileWindow: { start: string; end: string } | null;
  pmsWindow: { start: string; end: string } | null;
  onPeriodNow: boolean;
  flags: string[];
}

export interface CycleLog {
  id: string;
  startDate: string;
  endDate: string | null;
  flow: string | null;
  notes: string | null;
}

export interface DailyLog {
  id: string;
  date: string;
  symptoms: Record<string, number>;
  mood: number | null;
  moods: string[];
  energy: number | null;
  sleepHours: number | null;
  sleepQuality: number | null;
  pain: number | null;
  flow: string | null;
  discharge: string | null;
  water: number | null;
  exercise: number | null;
  journal: string | null;
  moodScore: number | null;
  moodLabel: string | null;
}

export interface Insight {
  kind: 'pattern' | 'prediction' | 'correlation' | 'trend' | 'alert' | 'streak';
  title: string;
  text: string;
  tone: 'info' | 'positive' | 'warning';
}

export type SeriesPoint = { date: string; burden: number; mood: number | null; energy: number | null; sleep: number | null; pain: number | null; moodScore: number | null } & Record<string, number | string | null>;

export interface InsightsResponse {
  totalLogs: number;
  streak: number;
  window: number;
  averages: Record<string, number>;
  topSymptoms: { key: string; avg: number }[];
  moodAvg: number | null;
  energyAvg: number | null;
  sleepAvg: number | null;
  painAvg: number | null;
  burdenChangePct: number | null;
  severity: 'none' | 'mild' | 'moderate' | 'high';
  phaseAverages: Partial<Record<Phase, number>>;
  insights: Insight[];
  tip: string;
  prediction: Prediction;
  series: SeriesPoint[];
}

export interface Doctor {
  id: string;
  userId: string;
  specialization: string;
  qualifications: string;
  experienceYrs: number;
  languages: string[];
  bio: string;
  clinicName: string;
  address: string;
  city: string;
  state: string;
  lat: number | null;
  lng: number | null;
  fee: number;
  freeForRural: boolean;
  teleconsult: boolean;
  rating: number;
  isSample: boolean;
  user: { name: string; avatarColor: string };
  nextSlot?: string | null;
  effectiveFee: number;
  distanceKm?: number | null;
  slots?: { id: string; startsAt: string; endsAt: string }[];
}

export interface Facility {
  id: string;
  name: string;
  type: string;
  address: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  phone: string | null;
  hours: string | null;
  services: string[];
  freePads: boolean;
  verified: boolean;
  isSample: boolean;
  distanceKm: number | null;
}

export interface NearbyPlace {
  id: string;
  name: string;
  kind: 'hospital' | 'clinic' | 'doctors' | 'pharmacy';
  lat: number;
  lng: number;
  phone: string | null;
  address: string | null;
  distanceKm: number;
  source: 'osm';
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}
