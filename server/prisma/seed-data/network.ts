import type { FacilityType, EventType } from '@prisma/client';

// ─────────── Real helplines (India) ───────────
export const HELPLINES = [
  { nameEn: 'National Emergency', nameHi: 'राष्ट्रीय आपातकाल', number: '112', descEn: 'Police, fire and medical emergencies — 24×7.', descHi: 'पुलिस, आग और चिकित्सा आपातकाल — 24×7।', urgent: true },
  { nameEn: 'Ambulance', nameHi: 'एम्बुलेंस', number: '108', descEn: 'Free emergency ambulance service.', descHi: 'मुफ़्त आपातकालीन एम्बुलेंस सेवा।', urgent: true },
  { nameEn: 'Pregnancy & infant transport', nameHi: 'गर्भवती व शिशु परिवहन', number: '102', descEn: 'Free transport for pregnant women and sick infants to health facilities.', descHi: 'गर्भवती महिलाओं और बीमार शिशुओं के लिए अस्पताल तक मुफ़्त परिवहन।', urgent: true },
  { nameEn: 'Tele-MANAS (mental health)', nameHi: 'टेली-मानस (मानसिक स्वास्थ्य)', number: '14416', descEn: 'Free, confidential 24×7 mental health support in many languages. Also 1-800-891-4416.', descHi: 'कई भाषाओं में मुफ़्त, गोपनीय 24×7 मानसिक स्वास्थ्य सहायता। 1-800-891-4416 भी।', urgent: true },
  { nameEn: 'Women Helpline', nameHi: 'महिला हेल्पलाइन', number: '181', descEn: 'Support for women facing violence or distress.', descHi: 'हिंसा या संकट झेल रही महिलाओं के लिए सहायता।', urgent: true },
  { nameEn: 'Health Helpline', nameHi: 'स्वास्थ्य हेल्पलाइन', number: '104', descEn: 'Free medical advice and health information (state services).', descHi: 'मुफ़्त चिकित्सा सलाह और स्वास्थ्य जानकारी (राज्य सेवाएँ)।', urgent: false },
  { nameEn: 'Childline', nameHi: 'चाइल्डलाइन', number: '1098', descEn: 'For children in need of care and protection.', descHi: 'देखभाल और सुरक्षा की ज़रूरत वाले बच्चों के लिए।', urgent: false },
  { nameEn: 'National Commission for Women (WhatsApp)', nameHi: 'राष्ट्रीय महिला आयोग (व्हाट्सऐप)', number: '7827170170', descEn: 'Report violence or rights violations against women.', descHi: 'महिलाओं के ख़िलाफ़ हिंसा या अधिकार उल्लंघन की शिकायत।', urgent: false },
  { nameEn: 'National AIDS Helpline', nameHi: 'राष्ट्रीय एड्स हेल्पलाइन', number: '1097', descEn: 'Confidential information on HIV/STI testing and treatment.', descHi: 'HIV/STI जाँच और इलाज पर गोपनीय जानकारी।', urgent: false },
];

// ─────────── Real government schemes ───────────
export const SCHEMES = [
  {
    nameEn: 'Menstrual Hygiene Scheme',
    nameHi: 'मासिक धर्म स्वच्छता योजना',
    descEn: 'Under the National Health Mission, adolescent girls receive subsidised sanitary napkin packs, mainly through ASHAs, along with awareness on menstrual hygiene.',
    descHi: 'राष्ट्रीय स्वास्थ्य मिशन के तहत किशोरियों को मुख्यतः आशा के माध्यम से रियायती सैनिटरी नैपकिन पैक और मासिक धर्म स्वच्छता की जानकारी मिलती है।',
    eligibilityEn: 'Adolescent girls (10–19 years), especially in rural areas. Coverage varies by state.',
    eligibilityHi: 'किशोरियाँ (10–19 वर्ष), ख़ासकर ग्रामीण क्षेत्रों में। राज्य के अनुसार कवरेज अलग।',
    howEn: 'Ask your village ASHA worker or the nearest PHC / Anganwadi. Many state school programmes also distribute free pads.',
    howHi: 'अपने गाँव की आशा कार्यकर्ता या नज़दीकी PHC / आंगनवाड़ी से पूछें। कई राज्यों के स्कूल कार्यक्रम भी मुफ़्त पैड बाँटते हैं।',
    link: 'https://nhm.gov.in',
    tags: ['pads', 'adolescent', 'rural'],
  },
  {
    nameEn: 'Jan Aushadhi Suvidha Sanitary Pads',
    nameHi: 'जन औषधि सुविधा सैनिटरी पैड',
    descEn: 'Oxo-biodegradable sanitary napkins sold at ₹1 per pad at Pradhan Mantri Bhartiya Janaushadhi Kendras across India.',
    descHi: 'देश भर के प्रधानमंत्री भारतीय जनऔषधि केंद्रों पर ₹1 प्रति पैड में ऑक्सो-बायोडिग्रेडेबल सैनिटरी नैपकिन।',
    eligibilityEn: 'Everyone.',
    eligibilityHi: 'सभी के लिए।',
    howEn: 'Visit any Janaushadhi Kendra. Use the official locator on the Janaushadhi website or the Find Care map in Vijayaa.',
    howHi: 'किसी भी जनऔषधि केंद्र पर जाएँ। जनऔषधि वेबसाइट का आधिकारिक लोकेटर या विजया का Find Care नक्शा देखें।',
    link: 'https://janaushadhi.gov.in',
    tags: ['pads', 'low-cost'],
  },
  {
    nameEn: 'Rashtriya Kishor Swasthya Karyakram (RKSK)',
    nameHi: 'राष्ट्रीय किशोर स्वास्थ्य कार्यक्रम (RKSK)',
    descEn: 'Adolescent Friendly Health Clinics offer free, confidential counselling and care on nutrition, sexual & reproductive health, mental health and more.',
    descHi: 'किशोर-अनुकूल स्वास्थ्य क्लिनिक पोषण, यौन एवं प्रजनन स्वास्थ्य, मानसिक स्वास्थ्य आदि पर मुफ़्त, गोपनीय परामर्श और देखभाल देते हैं।',
    eligibilityEn: 'Adolescents aged 10–19, girls and boys.',
    eligibilityHi: '10–19 वर्ष के किशोर, लड़के और लड़कियाँ।',
    howEn: 'Visit the AFHC (Ujala clinic) at your district hospital or CHC. Peer educators (Saathiya) also run village sessions.',
    howHi: 'ज़िला अस्पताल या CHC के AFHC (उजाला क्लिनिक) में जाएँ। सहकर्मी शिक्षक (साथिया) गाँवों में सत्र भी चलाते हैं।',
    link: 'https://nhm.gov.in',
    tags: ['adolescent', 'counselling'],
  },
  {
    nameEn: 'Anaemia Mukt Bharat & WIFS',
    nameHi: 'एनीमिया मुक्त भारत और WIFS',
    descEn: 'Free iron-folic acid supplements, deworming and anaemia testing for children, adolescents, women of reproductive age and pregnant women.',
    descHi: 'बच्चों, किशोरों, प्रजनन आयु की महिलाओं और गर्भवती महिलाओं के लिए मुफ़्त आयरन-फ़ोलिक एसिड, कृमि-नाशक और एनीमिया जाँच।',
    eligibilityEn: 'Children, adolescents (weekly blue tablet via schools), women 20–49, pregnant & lactating women.',
    eligibilityHi: 'बच्चे, किशोर (स्कूल से साप्ताहिक नीली गोली), 20–49 वर्ष की महिलाएँ, गर्भवती व धात्री महिलाएँ।',
    howEn: 'Ask at school, the Anganwadi centre, your ASHA or the nearest PHC.',
    howHi: 'स्कूल, आंगनवाड़ी केंद्र, अपनी आशा या नज़दीकी PHC पर पूछें।',
    link: 'https://anemiamuktbharat.info',
    tags: ['anaemia', 'nutrition', 'free'],
  },
  {
    nameEn: 'Janani Suraksha Yojana (JSY) & JSSK',
    nameHi: 'जननी सुरक्षा योजना (JSY) और JSSK',
    descEn: 'JSY gives cash assistance for institutional delivery. JSSK guarantees free delivery (including C-section), medicines, diagnostics, diet and transport at government facilities.',
    descHi: 'JSY संस्थागत प्रसव के लिए नकद सहायता देती है। JSSK सरकारी केंद्रों पर मुफ़्त प्रसव (सिज़ेरियन सहित), दवाएँ, जाँच, भोजन और परिवहन की गारंटी देता है।',
    eligibilityEn: 'Pregnant women delivering in government or accredited facilities (JSY amounts vary by state category).',
    eligibilityHi: 'सरकारी या मान्यता प्राप्त केंद्रों में प्रसव कराने वाली गर्भवती महिलाएँ (JSY राशि राज्य श्रेणी अनुसार)।',
    howEn: 'Register your pregnancy early with your ASHA/ANM and carry your MCP card and bank details.',
    howHi: 'आशा/ANM के साथ गर्भावस्था का जल्दी पंजीकरण कराएँ और MCP कार्ड व बैंक विवरण साथ रखें।',
    link: 'https://nhm.gov.in',
    tags: ['pregnancy', 'delivery', 'free'],
  },
  {
    nameEn: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    nameHi: 'प्रधानमंत्री मातृ वंदना योजना (PMMVY)',
    descEn: 'Maternity cash benefit paid directly to the bank account to support nutrition and wage loss — for the first child, and for a second child if it is a girl.',
    descHi: 'पोषण और मज़दूरी नुकसान की भरपाई के लिए सीधे बैंक खाते में मातृत्व नकद लाभ — पहले बच्चे के लिए, और दूसरी संतान बेटी हो तो उसके लिए भी।',
    eligibilityEn: 'Pregnant and lactating women (excluding those in regular government jobs with similar benefits).',
    eligibilityHi: 'गर्भवती और धात्री महिलाएँ (समान लाभ वाली नियमित सरकारी नौकरी वालों को छोड़कर)।',
    howEn: 'Apply through your Anganwadi worker or the PMMVY portal with Aadhaar, bank account and MCP card.',
    howHi: 'आधार, बैंक खाता और MCP कार्ड के साथ आंगनवाड़ी कार्यकर्ता या PMMVY पोर्टल से आवेदन करें।',
    link: 'https://pmmvy.wcd.gov.in',
    tags: ['pregnancy', 'cash'],
  },
  {
    nameEn: 'Ayushman Bharat PM-JAY',
    nameHi: 'आयुष्मान भारत PM-JAY',
    descEn: 'Cashless health cover of up to ₹5 lakh per family per year for hospital care, including many gynaecological procedures.',
    descHi: 'अस्पताल में इलाज के लिए प्रति परिवार प्रति वर्ष ₹5 लाख तक का कैशलेस स्वास्थ्य कवर, कई स्त्री रोग प्रक्रियाओं सहित।',
    eligibilityEn: 'Eligible poor and vulnerable families as per SECC data and state expansions; all citizens aged 70+.',
    eligibilityHi: 'SECC डेटा और राज्य विस्तार अनुसार पात्र गरीब व वंचित परिवार; 70+ आयु के सभी नागरिक।',
    howEn: 'Check eligibility on the official PM-JAY website or at a Common Service Centre, then get your Ayushman card.',
    howHi: 'आधिकारिक PM-JAY वेबसाइट या कॉमन सर्विस सेंटर पर पात्रता जाँचें, फिर आयुष्मान कार्ड बनवाएँ।',
    link: 'https://pmjay.gov.in',
    tags: ['insurance', 'hospital'],
  },
  {
    nameEn: 'Free family planning services',
    nameHi: 'मुफ़्त परिवार नियोजन सेवाएँ',
    descEn: 'Condoms, oral pills, the weekly non-hormonal pill Chhaya, injectable Antara, copper-T and emergency contraception are free at government facilities.',
    descHi: 'सरकारी केंद्रों पर कंडोम, गोलियाँ, साप्ताहिक नॉन-हार्मोनल गोली छाया, इंजेक्शन अंतरा, कॉपर-टी और आपातकालीन गर्भनिरोध मुफ़्त हैं।',
    eligibilityEn: 'All adults.',
    eligibilityHi: 'सभी वयस्क।',
    howEn: 'Ask your ASHA (home delivery of contraceptives is available in many states) or visit a PHC/CHC.',
    howHi: 'अपनी आशा से पूछें (कई राज्यों में गर्भनिरोधक घर पहुँचाए जाते हैं) या PHC/CHC जाएँ।',
    link: 'https://nhm.gov.in',
    tags: ['contraception', 'free'],
  },
];

// ─────────── Sample facilities (clearly marked; live OSM data supplements these) ───────────
interface Town {
  town: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  urban: boolean;
}
const TOWNS: Town[] = [
  { town: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462, urban: true },
  { town: 'Malihabad', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.9215, lng: 80.7136, urban: false },
  { town: 'Bakshi Ka Talab', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.9802, lng: 80.9305, urban: false },
  { town: 'Varanasi', district: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739, urban: true },
  { town: 'Sitapur', district: 'Sitapur', state: 'Uttar Pradesh', lat: 27.5706, lng: 80.6822, urban: false },
  { town: 'Patna', district: 'Patna', state: 'Bihar', lat: 25.5941, lng: 85.1376, urban: true },
  { town: 'Bihta', district: 'Patna', state: 'Bihar', lat: 25.5619, lng: 84.8687, urban: false },
  { town: 'Gaya', district: 'Gaya', state: 'Bihar', lat: 24.7914, lng: 85.0002, urban: true },
  { town: 'Muzaffarpur', district: 'Muzaffarpur', state: 'Bihar', lat: 26.1209, lng: 85.3647, urban: true },
  { town: 'Pune', district: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, urban: true },
  { town: 'Junnar', district: 'Pune', state: 'Maharashtra', lat: 19.2088, lng: 73.8752, urban: false },
  { town: 'Mumbai', district: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777, urban: true },
  { town: 'Nashik', district: 'Nashik', state: 'Maharashtra', lat: 19.9975, lng: 73.7898, urban: true },
  { town: 'Igatpuri', district: 'Nashik', state: 'Maharashtra', lat: 19.6956, lng: 73.5626, urban: false },
  { town: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', lat: 12.9716, lng: 77.5946, urban: true },
  { town: 'Hoskote', district: 'Bengaluru Rural', state: 'Karnataka', lat: 13.0707, lng: 77.7982, urban: false },
  { town: 'Mysuru', district: 'Mysuru', state: 'Karnataka', lat: 12.2958, lng: 76.6394, urban: true },
  { town: 'Hunsur', district: 'Mysuru', state: 'Karnataka', lat: 12.3096, lng: 76.2905, urban: false },
  { town: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873, urban: true },
  { town: 'Chomu', district: 'Jaipur', state: 'Rajasthan', lat: 27.1693, lng: 75.7208, urban: false },
  { town: 'Udaipur', district: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lng: 73.7125, urban: true },
  { town: 'Gogunda', district: 'Udaipur', state: 'Rajasthan', lat: 24.7629, lng: 73.5283, urban: false },
  { town: 'New Delhi', district: 'New Delhi', state: 'Delhi', lat: 28.6139, lng: 77.209, urban: true },
  { town: 'Najafgarh', district: 'South West Delhi', state: 'Delhi', lat: 28.6092, lng: 76.9798, urban: true },
];

export interface FacilitySeed {
  name: string;
  type: FacilityType;
  address: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  hours: string;
  services: string[];
  freePads: boolean;
}

const jitter = (n: number, i: number) => Math.round((n + ((i * 37) % 17 - 8) * 0.0021) * 10000) / 10000;

export function buildFacilities(): FacilitySeed[] {
  const out: FacilitySeed[] = [];
  TOWNS.forEach((t, i) => {
    const base = { district: t.district, state: t.state };
    if (t.urban) {
      out.push({ ...base, name: `District Women's Hospital, ${t.town}`, type: 'DISTRICT_HOSPITAL', address: `Civil Lines, ${t.town}`, lat: jitter(t.lat, i), lng: jitter(t.lng, i + 3), hours: 'OPD 9:00–14:00 · Emergency 24×7', services: ['Gynaecology', 'Maternity', 'Ultrasound', 'Family planning', 'Adolescent clinic'], freePads: false });
      out.push({ ...base, name: `Jan Aushadhi Kendra, ${t.town} Main Market`, type: 'JAN_AUSHADHI', address: `Main Market, ${t.town}`, lat: jitter(t.lat, i + 5), lng: jitter(t.lng, i + 7), hours: '9:00–21:00', services: ['₹1 Suvidha pads', 'Generic medicines'], freePads: false });
      out.push({ ...base, name: `Urban PHC, ${t.town}`, type: 'PHC', address: `Ward office, ${t.town}`, lat: jitter(t.lat, i + 9), lng: jitter(t.lng, i + 11), hours: '9:00–16:00 (Mon–Sat)', services: ['General OPD', 'Iron tablets', 'Immunisation', 'Contraception'], freePads: true });
    } else {
      out.push({ ...base, name: `Primary Health Centre, ${t.town}`, type: 'PHC', address: `Block HQ, ${t.town}`, lat: jitter(t.lat, i), lng: jitter(t.lng, i + 2), hours: '9:00–16:00 (Mon–Sat) · Delivery 24×7', services: ['General OPD', 'ANC check-ups', 'Iron tablets', 'Contraception', 'Free pads for adolescents'], freePads: true });
      out.push({ ...base, name: `Community Health Centre, ${t.town}`, type: 'CHC', address: `Near bus stand, ${t.town}`, lat: jitter(t.lat, i + 4), lng: jitter(t.lng, i + 6), hours: 'OPD 9:00–14:00 · Emergency 24×7', services: ['Gynaecologist (visiting)', 'Lab tests', 'Maternity', 'Adolescent (Ujala) clinic'], freePads: true });
      out.push({ ...base, name: `Anganwadi Centre, ${t.town}`, type: 'ANGANWADI', address: `Village centre, ${t.town}`, lat: jitter(t.lat, i + 8), lng: jitter(t.lng, i + 10), hours: '9:00–13:00', services: ['Nutrition', 'IFA tablets', 'Pregnancy registration', 'PMMVY help'], freePads: false });
    }
  });
  out.push({ district: 'Lucknow', state: 'Uttar Pradesh', name: 'Community Pad Bank — Aliganj', type: 'PAD_BANK', address: 'Aliganj, Lucknow', lat: 26.8925, lng: 80.9405, hours: 'Sat–Sun 10:00–17:00', services: ['Free pads', 'Cloth pad kits', 'Awareness sessions'], freePads: true });
  out.push({ district: 'Patna', state: 'Bihar', name: 'Community Pad Bank — Danapur', type: 'PAD_BANK', address: 'Danapur, Patna', lat: 25.6337, lng: 85.0466, hours: 'Daily 10:00–18:00', services: ['Free pads', 'Menstrual cups (subsidised)'], freePads: true });
  out.push({ district: 'Jaipur', state: 'Rajasthan', name: 'Community Pad Bank — Sanganer', type: 'PAD_BANK', address: 'Sanganer, Jaipur', lat: 26.8228, lng: 75.7942, hours: 'Mon–Fri 11:00–17:00', services: ['Free pads', 'Cloth pad stitching workshops'], freePads: true });
  return out;
}

// ─────────── Sample doctors ───────────
export const DOCTORS = [
  { name: 'Dr. Anjali Sharma', email: 'dr.anjali@demo.vijayaa.app', specialization: 'Gynaecologist', qualifications: 'MBBS, MS (Obstetrics & Gynaecology)', experienceYrs: 14, languages: ['English', 'Hindi'], clinicName: 'Vijayaa Partner Clinic — Gomti Nagar', address: 'Gomti Nagar', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8505, lng: 81.0, fee: 400, bio: 'Special interest in adolescent health, PCOS and menopause care. Believes every woman deserves to be heard.' },
  { name: 'Dr. Kavita Rao', email: 'dr.kavita@demo.vijayaa.app', specialization: 'Gynaecologist', qualifications: 'MBBS, DGO, DNB', experienceYrs: 20, languages: ['English', 'Kannada', 'Hindi'], clinicName: 'Vijayaa Partner Clinic — Jayanagar', address: 'Jayanagar 4th Block', city: 'Bengaluru', state: 'Karnataka', lat: 12.925, lng: 77.5938, fee: 600, bio: 'Menopause and endometriosis specialist. Runs free monthly camps for rural women around Bengaluru.' },
  { name: 'Dr. Meera Iyer', email: 'dr.meera@demo.vijayaa.app', specialization: 'Endocrinologist', qualifications: 'MBBS, MD, DM (Endocrinology)', experienceYrs: 11, languages: ['English', 'Hindi', 'Marathi'], clinicName: 'Vijayaa Partner Clinic — Kothrud', address: 'Kothrud', city: 'Pune', state: 'Maharashtra', lat: 18.5074, lng: 73.8077, fee: 700, bio: 'Focus on PCOS, thyroid disorders and insulin resistance in young women.' },
  { name: 'Dr. Farah Khan', email: 'dr.farah@demo.vijayaa.app', specialization: 'Psychologist', qualifications: 'M.Phil Clinical Psychology (RCI registered)', experienceYrs: 9, languages: ['English', 'Hindi', 'Urdu'], clinicName: 'Vijayaa Online Counselling', address: 'Online', city: 'New Delhi', state: 'Delhi', lat: 28.5672, lng: 77.21, fee: 300, bio: 'CBT-based counselling for PMDD, postpartum mood, anxiety and perimenopause transitions.' },
  { name: 'Dr. Ritu Verma', email: 'dr.ritu@demo.vijayaa.app', specialization: 'Nutritionist', qualifications: 'M.Sc Food & Nutrition, Certified Diabetes Educator', experienceYrs: 8, languages: ['Hindi', 'English'], clinicName: 'Vijayaa Partner Clinic — Boring Road', address: 'Boring Road', city: 'Patna', state: 'Bihar', lat: 25.6093, lng: 85.1235, fee: 250, bio: 'Affordable Indian diet plans for anaemia, PCOS and healthy pregnancy.' },
  { name: 'Dr. Sunita Meena', email: 'dr.sunita@demo.vijayaa.app', specialization: 'Gynaecologist', qualifications: 'MBBS, MS (OBG)', experienceYrs: 16, languages: ['Hindi', 'English', 'Rajasthani'], clinicName: 'Vijayaa Partner Clinic — Malviya Nagar', address: 'Malviya Nagar', city: 'Jaipur', state: 'Rajasthan', lat: 26.8549, lng: 75.8243, fee: 350, bio: 'Works closely with ASHA networks in rural Rajasthan. Free teleconsults for rural patients.' },
  { name: 'Dr. Priyanka Das', email: 'dr.priyanka@demo.vijayaa.app', specialization: 'General Physician', qualifications: 'MBBS, MD (Medicine)', experienceYrs: 7, languages: ['English', 'Hindi', 'Bengali'], clinicName: 'Vijayaa Online Clinic', address: 'Online', city: 'Mumbai', state: 'Maharashtra', lat: 19.0596, lng: 72.8295, fee: 200, bio: 'First point of contact for period problems, UTIs, anaemia and general health.' },
  { name: 'Dr. Lakshmi Narayan', email: 'dr.lakshmi@demo.vijayaa.app', specialization: 'Paediatrician', qualifications: 'MBBS, MD (Paediatrics)', experienceYrs: 12, languages: ['English', 'Kannada', 'Tamil'], clinicName: 'Vijayaa Partner Clinic — Saraswathipuram', address: 'Saraswathipuram', city: 'Mysuru', state: 'Karnataka', lat: 12.3091, lng: 76.6261, fee: 300, bio: 'Adolescent medicine: puberty, first periods, growth and nutrition for girls 9–18.' },
];

// ─────────── Sample ASHA / ANM workers (placeholder phone numbers) ───────────
export const ASHAS = [
  { name: 'Sarita Devi', role: 'ASHA', village: 'Malihabad', district: 'Lucknow', state: 'Uttar Pradesh', languages: ['Hindi', 'Awadhi'] },
  { name: 'Kamla Yadav', role: 'ANM', village: 'Bakshi Ka Talab', district: 'Lucknow', state: 'Uttar Pradesh', languages: ['Hindi'] },
  { name: 'Rekha Kumari', role: 'ASHA', village: 'Bihta', district: 'Patna', state: 'Bihar', languages: ['Hindi', 'Bhojpuri', 'Magahi'] },
  { name: 'Pinki Devi', role: 'AWW', village: 'Bodh Gaya', district: 'Gaya', state: 'Bihar', languages: ['Hindi', 'Magahi'] },
  { name: 'Savita Pawar', role: 'ASHA', village: 'Junnar', district: 'Pune', state: 'Maharashtra', languages: ['Marathi', 'Hindi'] },
  { name: 'Mangal Bhoir', role: 'ASHA', village: 'Igatpuri', district: 'Nashik', state: 'Maharashtra', languages: ['Marathi'] },
  { name: 'Gowramma', role: 'ASHA', village: 'Hoskote', district: 'Bengaluru Rural', state: 'Karnataka', languages: ['Kannada', 'Telugu'] },
  { name: 'Shanthamma', role: 'ANM', village: 'Hunsur', district: 'Mysuru', state: 'Karnataka', languages: ['Kannada'] },
  { name: 'Geeta Bairwa', role: 'ASHA', village: 'Chomu', district: 'Jaipur', state: 'Rajasthan', languages: ['Hindi', 'Rajasthani'] },
  { name: 'Lalita Gameti', role: 'ASHA', village: 'Gogunda', district: 'Udaipur', state: 'Rajasthan', languages: ['Hindi', 'Mewari'] },
];

// ─────────── Sample upcoming events ───────────
export const EVENTS: { title: string; description: string; type: EventType; daysFromNow: number; hour: number; venue: string; district: string; state: string; lat: number; lng: number; capacity: number; padsTarget: number }[] = [
  { title: 'Pad Drive & Hygiene Talk — Malihabad', description: 'Distributing free sanitary pads and cloth-pad kits to adolescent girls and women, with a 30-minute session on safe menstrual hygiene in Hindi. Volunteers needed for registration and distribution.', type: 'PAD_DRIVE', daysFromNow: 5, hour: 10, venue: 'Panchayat Bhawan, Malihabad', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.9215, lng: 80.7136, capacity: 40, padsTarget: 1500 },
  { title: '"Periods Are Normal" — School Session, Bihta', description: 'Interactive session for girls and boys of classes 6–9 on puberty, periods and busting myths. Includes Q&A box for anonymous questions.', type: 'SCHOOL_SESSION', daysFromNow: 9, hour: 11, venue: 'Government Middle School, Bihta', district: 'Patna', state: 'Bihar', lat: 25.5619, lng: 84.8687, capacity: 25, padsTarget: 600 },
  { title: 'Women\'s Health Camp — Gogunda', description: 'Free haemoglobin testing, BP and sugar checks, gynaecology consults and PCOS awareness. Partnering with local ASHAs and the CHC.', type: 'HEALTH_CAMP', daysFromNow: 14, hour: 9, venue: 'CHC Grounds, Gogunda', district: 'Udaipur', state: 'Rajasthan', lat: 24.7629, lng: 73.5283, capacity: 60, padsTarget: 1000 },
  { title: 'Menopause Matters — Online Webinar', description: 'An open conversation with a gynaecologist and a counsellor on perimenopause symptoms, HRT myths and emotional wellbeing. In Hindi and English.', type: 'WEBINAR', daysFromNow: 7, hour: 18, venue: 'Online (link shared on sign-up)', district: 'Online', state: 'Delhi', lat: 28.6139, lng: 77.209, capacity: 300, padsTarget: 0 },
  { title: 'Menstrual Hygiene Day Walk — Pune', description: 'Awareness walk and street play on breaking period taboos, followed by a pad donation drive for nearby bastis. Everyone welcome — especially men and boys!', type: 'AWARENESS_WALK', daysFromNow: 20, hour: 7, venue: 'Shaniwar Wada to Lal Mahal', district: 'Pune', state: 'Maharashtra', lat: 18.5195, lng: 73.8553, capacity: 150, padsTarget: 2000 },
  { title: 'Pad Drive — Hoskote Villages', description: 'Door-to-door distribution of pads and iron tablets with ASHA workers across three villages. Volunteers with two-wheelers especially welcome.', type: 'PAD_DRIVE', daysFromNow: 12, hour: 9, venue: 'Hoskote Taluk Office', district: 'Bengaluru Rural', state: 'Karnataka', lat: 13.0707, lng: 77.7982, capacity: 30, padsTarget: 1200 },
];
