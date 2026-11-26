/**
 * Rule-based fallback for Sakhi, the Vijayaa companion.
 * Used when every AI key is unavailable. Answers are curated, medically conservative, and bilingual (EN / HI).
 * Extends the keyword engine from the original prototype to cover every life stage.
 */

export type Lang = 'en' | 'hi';

interface Intent {
  id: string;
  keywords: string[]; // lowercase, English + Hindi + Hinglish
  en: string;
  hi: string;
  chips?: { en: string; hi: string; link?: string }[];
}

const RED_FLAG: Intent = {
  id: 'red_flag',
  keywords: [
    'soaking', 'every hour', 'faint', 'fainted', 'unconscious', 'severe pain', 'unbearable', 'chest pain', 'can\'t breathe',
    'cannot breathe', 'suicide', 'kill myself', 'end my life', 'self harm', 'want to die', 'bleeding after menopause',
    'pregnant and bleeding', 'high fever', 'behosh', 'bahut zyada khoon', 'marna chahti', 'aatmhatya', 'खून बहुत', 'बेहोश', 'आत्महत्या',
  ],
  en: `**This sounds like it needs urgent care. Please don't wait.**

• **Emergency:** call **112** (all emergencies) or **108** (ambulance).
• **Health advice:** call **104** (free state health helpline).
• **If you're having thoughts of harming yourself:** please call **Tele-MANAS 14416** (free, 24×7, in Hindi and regional languages). You are not alone, and you matter.

Signs that always need a doctor the same day:
• soaking a pad every hour for 2+ hours
• fainting or dizziness
• severe one-sided pain
• fever with pelvic pain
• any bleeding after menopause

The **Find Care** page shows the nearest hospital or PHC.`,
  hi: `**यह स्थिति तुरंत देखभाल माँगती है — कृपया इंतज़ार न करें।**

• **आपातकाल:** **112** (सभी आपात स्थितियाँ) या **108** (एम्बुलेंस) पर कॉल करें।
• **स्वास्थ्य सलाह:** **104** (मुफ़्त राज्य स्वास्थ्य हेल्पलाइन)।
• **अगर ख़ुद को नुकसान पहुँचाने के विचार आ रहे हैं:** **टेली-मानस 14416** पर कॉल करें (मुफ़्त, 24×7)। आप अकेली नहीं हैं, आप मायने रखती हैं।

इन लक्षणों में उसी दिन डॉक्टर ज़रूरी है:
• हर घंटे पैड भीग जाना (2 घंटे से ज़्यादा)
• चक्कर या बेहोशी
• एक तरफ़ तेज़ दर्द
• बुख़ार के साथ पेट के निचले हिस्से में दर्द
• मेनोपॉज़ के बाद कोई भी ब्लीडिंग

**Find Care** पेज पर नज़दीकी अस्पताल या PHC देखें।`,
  chips: [{ en: 'Find nearest hospital', hi: 'नज़दीकी अस्पताल', link: '/care' }],
};

const INTENTS: Intent[] = [
  {
    id: 'first_period',
    keywords: ['first period', 'menarche', 'pehla period', 'pehli baar', 'started bleeding', 'my daughter', 'beti', 'पहला पीरियड', 'पहली बार', '11 years', '12 years', '13 years'],
    en: `A first period is a normal, healthy sign that the body is growing up. It usually starts between **ages 9 and 15**.

**What to expect:**
• Bleeding lasts **2–7 days**. The first periods may be light, brown, or irregular for 1–2 years, and that's normal.
• Mild cramps, tiredness or mood changes can happen.

**What to keep ready:**
• A pad (or a clean cotton cloth if pads aren't available).
• A spare underwear and a small bag.

Change pads every **4–6 hours** and wash hands before and after.

**For parents:** talk openly and calmly. Your reassurance matters more than any product.

The **First Period Guide** in Learn is written for young girls, in simple Hindi and English.`,
    hi: `पहला पीरियड शरीर के बढ़ने का एक सामान्य और स्वस्थ संकेत है। यह आमतौर पर **9 से 15 साल** की उम्र में शुरू होता है।

**क्या उम्मीद करें:**
• ब्लीडिंग **2–7 दिन** चलती है। शुरुआती 1–2 साल पीरियड हल्के, भूरे या अनियमित हो सकते हैं — यह सामान्य है।
• हल्का दर्द, थकान या मूड बदलना हो सकता है।

**साथ में रखें:**
• एक पैड (या साफ़ सूती कपड़ा अगर पैड न हों)।
• एक अतिरिक्त अंडरवियर और छोटा बैग।

हर **4–6 घंटे** में पैड बदलें और पहले-बाद हाथ धोएँ।

**माता-पिता के लिए:** शांति और खुलेपन से बात करें। आपका भरोसा किसी भी प्रोडक्ट से ज़्यादा मायने रखता है।

Learn में **पहला पीरियड गाइड** बच्चियों के लिए आसान हिंदी-अंग्रेज़ी में है।`,
    chips: [{ en: 'Open First Period Guide', hi: 'पहला पीरियड गाइड', link: '/learn/first-period' }],
  },
  {
    id: 'cramps',
    keywords: ['cramp', 'period pain', 'stomach pain', 'dysmenorrhea', 'pet dard', 'pet me dard', 'kamar dard', 'lower back', 'dard', 'पेट दर्द', 'दर्द', 'ऐंठन'],
    en: `Period cramps happen because the uterus contracts to shed its lining. Chemicals called **prostaglandins** cause the pain.

**Relief you can try now:**
• **Heat:** a hot-water bottle or warm towel on the lower belly for 15–20 minutes.
• **Gentle movement:** try *Balasana* (child's pose), *Supta Baddha Konasana*, or a slow 10-minute walk. See **Exercises → Cramp Relief Flow**.
• **Warm drinks:** ajwain water, ginger tea, or warm water with a pinch of saunf.
• **Pain relief:** an over-the-counter pain reliever like ibuprofen or mefenamic acid can help. Take it **after food**, follow the label, and ask a pharmacist if you're unsure.

**See a doctor if:**
• pain stops you from school or work every month
• painkillers don't help
• pain started suddenly after years of easy periods

This can be a sign of **endometriosis** or fibroids, which are treatable.`,
    hi: `पीरियड का दर्द इसलिए होता है क्योंकि गर्भाशय अपनी परत निकालने के लिए सिकुड़ता है। **प्रोस्टाग्लैंडिन** नाम के रसायन दर्द पैदा करते हैं।

**अभी ये आज़माएँ:**
• **सिकाई:** पेट के निचले हिस्से पर गर्म पानी की बोतल या गर्म तौलिया 15–20 मिनट।
• **हल्का व्यायाम:** *बालासन*, *सुप्त बद्ध कोणासन* या 10 मिनट धीमी सैर। देखें **Exercises → Cramp Relief Flow**।
• **गर्म पेय:** अजवाइन का पानी, अदरक की चाय, या चुटकी भर सौंफ वाला गर्म पानी।
• **दर्द की दवा:** आइबुप्रोफ़ेन या मेफ़ेनामिक एसिड जैसी दवा मदद कर सकती है। इसे **खाने के बाद** लें, लेबल के अनुसार, और शक हो तो फ़ार्मासिस्ट से पूछें।

**डॉक्टर से मिलें अगर:**
• दर्द की वजह से हर महीने स्कूल या काम छूटता है
• दवा से आराम नहीं मिलता
• सालों आराम से पीरियड के बाद अचानक तेज़ दर्द शुरू हुआ

यह **एंडोमेट्रियोसिस** या फ़ाइब्रॉइड का संकेत हो सकता है, जिनका इलाज संभव है।`,
    chips: [
      { en: 'Cramp relief exercises', hi: 'दर्द राहत व्यायाम', link: '/exercises?for=CRAMPS' },
      { en: 'Log today\'s pain', hi: 'आज का दर्द दर्ज करें', link: '/track/log' },
    ],
  },
  {
    id: 'irregular',
    keywords: ['irregular', 'late period', 'missed period', 'delayed', 'no period', 'period nahi', 'period late', 'mahina nahi', 'cycle', 'अनियमित', 'पीरियड नहीं', 'देर से'],
    en: `A cycle anywhere from **21 to 35 days** is considered normal for adults. For teenagers, the range is 21–45 days.

**Common reasons a period is late or irregular:**
• stress, travel, illness
• sudden weight change, intense exercise
• thyroid problems, **PCOS**
• breastfeeding, perimenopause
• pregnancy, if you're sexually active (a home test after a missed period is reliable)

**See a doctor if:**
• you've had no period for **3 months** (and you're not pregnant)
• cycles are regularly shorter than 21 or longer than 35 days
• there's bleeding between periods

Logging each period in the **Tracker** helps Vijayaa spot patterns. You can then share a **Health Report** with your doctor.`,
    hi: `वयस्कों में **21 से 35 दिन** का चक्र सामान्य माना जाता है। किशोरियों के लिए यह 21–45 दिन है।

**पीरियड देर से या अनियमित होने के आम कारण:**
• तनाव, यात्रा, बीमारी
• अचानक वज़न बदलना, बहुत ज़्यादा व्यायाम
• थायरॉइड, **PCOS**
• स्तनपान, पेरीमेनोपॉज़
• गर्भावस्था, अगर आप यौन रूप से सक्रिय हैं (पीरियड मिस होने के बाद घर पर टेस्ट भरोसेमंद है)

**डॉक्टर से मिलें अगर:**
• **3 महीने** से पीरियड नहीं आया (और गर्भवती नहीं हैं)
• चक्र लगातार 21 दिन से छोटा या 35 दिन से लंबा है
• बीच में ब्लीडिंग होती है

**ट्रैकर** में हर पीरियड दर्ज करें ताकि विजया पैटर्न पहचान सके। फिर डॉक्टर के साथ **हेल्थ रिपोर्ट** शेयर करें।`,
    chips: [{ en: 'Log my period', hi: 'पीरियड दर्ज करें', link: '/track' }],
  },
  {
    id: 'pcos',
    keywords: ['pcos', 'pcod', 'polycystic', 'facial hair', 'chehre pe baal', 'acne and weight', 'insulin resistance', 'पीसीओएस', 'पीसीओडी'],
    en: `**PCOS (Polycystic Ovary Syndrome)** affects roughly **1 in 5 women in India**. It's a hormonal condition, not your fault, and it's very manageable.

**Common signs:**
• irregular or missed periods
• acne, extra facial or body hair
• hair thinning, weight gain around the belly
• dark skin patches on the neck

**What helps most:**
• **Food:** fewer refined carbs and sugar. More dal, millets (ragi, jowar, bajra), vegetables, protein at every meal.
• **Movement:** 30 minutes a day. Strength training and yoga improve insulin sensitivity.
• **Weight:** even a **5–10% weight loss**, if overweight, can bring periods back.
• **Sleep and stress care:** these matter too.
• **Treatment:** a gynaecologist can confirm diagnosis (ultrasound + blood tests) and may suggest treatment for cycles, skin, or fertility.

Try the **PCOS Movement** routine in Exercises and the **PCOS module** in Learn.`,
    hi: `**PCOS (पॉलीसिस्टिक ओवरी सिंड्रोम)** भारत में लगभग **हर 5 में से 1 महिला** को प्रभावित करता है। यह एक हार्मोनल स्थिति है — आपकी गलती नहीं — और इसे अच्छी तरह संभाला जा सकता है।

**आम लक्षण:**
• अनियमित या मिस्ड पीरियड
• मुँहासे, चेहरे या शरीर पर ज़्यादा बाल
• बाल पतले होना, पेट के आसपास वज़न
• गर्दन पर काले धब्बे

**सबसे ज़्यादा क्या मदद करता है:**
• **खाना:** मैदा और चीनी कम करें। दाल, मोटा अनाज (रागी, ज्वार, बाजरा), सब्ज़ियाँ, हर भोजन में प्रोटीन।
• **व्यायाम:** रोज़ 30 मिनट। स्ट्रेंथ ट्रेनिंग और योग इंसुलिन संवेदनशीलता सुधारते हैं।
• **वज़न:** ज़्यादा वज़न हो तो सिर्फ़ **5–10% वज़न कम** करने से भी पीरियड लौट सकते हैं।
• **नींद और तनाव:** इनका ध्यान रखना भी ज़रूरी है।
• **इलाज:** स्त्री रोग विशेषज्ञ अल्ट्रासाउंड और ब्लड टेस्ट से पुष्टि कर सकती हैं और चक्र, त्वचा या प्रजनन के लिए इलाज सुझा सकती हैं।

Exercises में **PCOS Movement** और Learn में **PCOS मॉड्यूल** देखें।`,
    chips: [
      { en: 'PCOS module', hi: 'PCOS मॉड्यूल', link: '/learn/pcos' },
      { en: 'Find a gynaecologist', hi: 'स्त्री रोग विशेषज्ञ खोजें', link: '/doctors' },
    ],
  },
  {
    id: 'endometriosis',
    keywords: ['endometriosis', 'endo', 'painful sex', 'pain during sex', 'very painful periods', 'एंडोमेट्रियोसिस'],
    en: `**Endometriosis** is when tissue similar to the uterine lining grows outside the uterus. It can cause:
• very painful periods
• pain during sex or when passing stool or urine
• heavy bleeding
• difficulty getting pregnant

On average it takes **7–10 years** to be diagnosed, often because period pain is dismissed as "normal". **Severe pain is not normal.** You deserve to be heard.

**What you can do:**
• Track pain levels daily in the **Tracker**. A written record helps doctors take it seriously.
• See a **gynaecologist**, ideally one experienced with endometriosis. Treatments include pain management, hormonal therapy, and surgery when needed.
• Heat, gentle yoga and anti-inflammatory foods (turmeric, omega-3 rich foods) can ease symptoms. They are not a cure.`,
    hi: `**एंडोमेट्रियोसिस** में गर्भाशय की परत जैसा ऊतक गर्भाशय के बाहर बढ़ने लगता है। इससे हो सकता है:
• बहुत दर्दनाक पीरियड
• संबंध बनाते समय, या शौच/पेशाब के समय दर्द
• भारी ब्लीडिंग
• गर्भधारण में कठिनाई

इसकी पहचान में औसतन **7–10 साल** लगते हैं, क्योंकि पीरियड के दर्द को अक्सर "सामान्य" कह दिया जाता है। **तेज़ दर्द सामान्य नहीं है** — आपकी बात सुनी जानी चाहिए।

**आप क्या कर सकती हैं:**
• **ट्रैकर** में रोज़ दर्द का स्तर दर्ज करें। लिखित रिकॉर्ड से डॉक्टर इसे गंभीरता से लेते हैं।
• **स्त्री रोग विशेषज्ञ** से मिलें, संभव हो तो एंडोमेट्रियोसिस की जानकार। इलाज में दर्द प्रबंधन, हार्मोनल थेरेपी और ज़रूरत पड़ने पर सर्जरी शामिल है।
• सिकाई, हल्का योग और सूजन-रोधी भोजन (हल्दी, ओमेगा-3 वाले खाद्य) लक्षणों में राहत देते हैं, पर यह इलाज नहीं है।`,
    chips: [{ en: 'Book a consult', hi: 'परामर्श बुक करें', link: '/doctors' }],
  },
  {
    id: 'hygiene',
    keywords: ['pad', 'pads', 'sanitary', 'tampon', 'menstrual cup', 'cup', 'cloth', 'kapda', 'hygiene', 'rash', 'itching', 'khujli', 'saaf', 'पैड', 'कपड़ा', 'खुजली', 'सफ़ाई'],
    en: `**Safe period hygiene, whichever product you use:**

• **Pads:** change every **4–6 hours**, even if the flow is light. This prevents rashes and infections.
• **Cloth:** wash with soap and cold water, then dry **fully in sunlight** (sunlight kills germs). Store in a clean, dry place. Don't hide it damp.
• **Menstrual cup:** reusable for up to 10 years. Empty every 8–12 hours and boil between cycles. Very affordable over time.
• **Washing:** wash the outer area with plain water, front to back. **No soap inside**, and no douching.
• **Disposal:** wrap used pads in paper before throwing them away.

**Low-cost pads:** **Jan Aushadhi Kendras** sell "Suvidha" biodegradable pads at **₹1 per pad**. Many PHCs and schools give free pads under the **Menstrual Hygiene Scheme**. Check **Find Care** for the nearest one, or **Request Pads** if you can't access any.`,
    hi: `**सुरक्षित पीरियड स्वच्छता — कोई भी प्रोडक्ट इस्तेमाल करें:**

• **पैड:** हर **4–6 घंटे** में बदलें, फ़्लो हल्का हो तब भी। इससे रैश और संक्रमण से बचाव होता है।
• **कपड़ा:** साबुन और ठंडे पानी से धोएँ, फिर **धूप में पूरी तरह सुखाएँ** (धूप कीटाणु मारती है)। साफ़-सूखी जगह रखें — गीला छिपाकर न रखें।
• **मेंस्ट्रुअल कप:** 10 साल तक दोबारा इस्तेमाल हो सकता है। हर 8–12 घंटे में ख़ाली करें और हर चक्र के बीच उबालें। लंबे समय में बहुत सस्ता।
• **धोना:** बाहरी हिस्से को सादे पानी से आगे से पीछे की ओर धोएँ। **अंदर साबुन न लगाएँ**, डूशिंग न करें।
• **फेंकना:** इस्तेमाल किया पैड काग़ज़ में लपेटकर फेंकें।

**सस्ते पैड:** **जन औषधि केंद्र** पर "सुविधा" बायोडिग्रेडेबल पैड **₹1 प्रति पैड** मिलते हैं। कई PHC और स्कूल **मासिक धर्म स्वच्छता योजना** के तहत मुफ़्त पैड देते हैं। **Find Care** में नज़दीकी केंद्र देखें, या पैड न मिलें तो **Request Pads** करें।`,
    chips: [
      { en: 'Find ₹1 pads near me', hi: '₹1 पैड कहाँ मिलेंगे', link: '/care?type=JAN_AUSHADHI' },
      { en: 'Request free pads', hi: 'मुफ़्त पैड माँगें', link: '/outreach/request' },
    ],
  },
  {
    id: 'heavy',
    keywords: ['heavy bleeding', 'heavy flow', 'clots', 'heavy period', 'zyada khoon', 'bahut bleeding', 'thakke', 'भारी', 'ज़्यादा खून', 'थक्के'],
    en: `**Heavy bleeding (menorrhagia)** can lead to anaemia, which is already very common in India. Signs your flow is too heavy:
• changing a pad **every 1–2 hours**
• clots larger than a ₹5 coin
• periods lasting **more than 7 days**
• feeling dizzy, breathless or very tired

**What to do:**
• Eat iron-rich foods: green leafy vegetables (palak, methi), jaggery (gur), dates, beetroot, chana, ragi.
• Have vitamin C alongside (amla, lemon, guava) to absorb iron better. Avoid tea right after meals.
• See a doctor for a **haemoglobin test**. Causes like fibroids, thyroid problems or hormonal imbalance are treatable.
• **Free iron-folic acid tablets** are available at PHCs and Anganwadis.`,
    hi: `**भारी ब्लीडिंग** से एनीमिया हो सकता है, जो भारत में पहले से बहुत आम है। फ़्लो बहुत भारी होने के संकेत:
• **हर 1–2 घंटे** में पैड बदलना
• ₹5 के सिक्के से बड़े थक्के
• पीरियड **7 दिन से ज़्यादा** चलना
• चक्कर, साँस फूलना या बहुत थकान

**क्या करें:**
• आयरन वाला भोजन लें: हरी पत्तेदार सब्ज़ियाँ (पालक, मेथी), गुड़, खजूर, चुकंदर, चना, रागी।
• साथ में विटामिन C (आँवला, नींबू, अमरूद) लें ताकि आयरन बेहतर सोखे। खाने के तुरंत बाद चाय न पिएँ।
• **हीमोग्लोबिन टेस्ट** के लिए डॉक्टर से मिलें। फ़ाइब्रॉइड, थायरॉइड या हार्मोन असंतुलन जैसे कारणों का इलाज संभव है।
• PHC और आंगनवाड़ी में **मुफ़्त आयरन-फ़ोलिक एसिड गोलियाँ** मिलती हैं।`,
    chips: [{ en: 'Find nearest PHC', hi: 'नज़दीकी PHC', link: '/care?type=PHC' }],
  },
  {
    id: 'hot_flash',
    keywords: ['hot flash', 'hot flush', 'sweat', 'night sweat', 'flushing', 'burning', 'garmi', 'pasina', 'गर्मी', 'पसीना'],
    en: `Hot flashes can feel sudden and exhausting. They happen because falling **estrogen** unsettles the body's internal thermostat, the hypothalamus.

**Right now:**
• Sip cool water slowly. Place a damp cloth on the back of your neck or wrists.
• Try **4-7-8 breathing**: in for 4, hold for 7, out for 8. Repeat 4 times. See **Quick Relief**.

**Day to day:**
• Common triggers: hot chai on an empty stomach, spicy or fried food in the evening, alcohol, warm rooms.
• Wear loose cotton in layers. Keep a hand fan handy.
• Cooling drinks like saunf (fennel) water or coriander water are traditional comforts.
• Regular exercise and a healthy weight reduce flashes over time.

**If they disturb sleep or work,** a gynaecologist can discuss options including **HRT**, which is safe for many women when started before 60.`,
    hi: `हॉट फ़्लैश अचानक और थका देने वाले हो सकते हैं। ये इसलिए होते हैं क्योंकि घटता **एस्ट्रोजन** शरीर के तापमान नियंत्रक (हाइपोथैलेमस) को अस्थिर करता है।

**अभी:**
• धीरे-धीरे ठंडा पानी पिएँ। गर्दन के पीछे या कलाई पर गीला कपड़ा रखें।
• **4-7-8 साँस** आज़माएँ: 4 तक साँस लें, 7 तक रोकें, 8 तक छोड़ें। 4 बार दोहराएँ। देखें **Quick Relief**।

**रोज़ाना:**
• आम ट्रिगर: ख़ाली पेट गर्म चाय, शाम को मसालेदार या तला खाना, शराब, गर्म कमरे।
• ढीले सूती कपड़े परतों में पहनें। हाथ का पंखा साथ रखें।
• सौंफ या धनिये का पानी जैसे ठंडक देने वाले पेय पारंपरिक रूप से आराम देते हैं।
• नियमित व्यायाम और स्वस्थ वज़न से समय के साथ फ़्लैश कम होते हैं।

**अगर नींद या काम में बाधा हो,** तो स्त्री रोग विशेषज्ञ **HRT** सहित विकल्पों पर बात कर सकती हैं, जो 60 से पहले शुरू करने पर कई महिलाओं के लिए सुरक्षित है।`,
    chips: [{ en: 'Cooling breath', hi: 'ठंडी साँस', link: '/wellness/relief' }],
  },
  {
    id: 'menopause',
    keywords: ['menopause', 'perimenopause', 'periods stopping', 'hrt', 'hormone therapy', 'rajonivritti', 'मेनोपॉज़', 'रजोनिवृत्ति', 'vaginal dryness', 'bone'],
    en: `**Menopause** is confirmed after **12 months without a period**. In India it usually happens between **45 and 52**. The years before it, called **perimenopause**, can bring:
• irregular periods
• hot flashes, night sweats
• poor sleep, mood swings, brain fog
• vaginal dryness, joint aches

**Protect your long-term health:**
• **Bones:** calcium (milk, curd, ragi, til) + vitamin D (morning sun), plus weight-bearing exercise like walking or yoga.
• **Heart:** check blood pressure, sugar and cholesterol yearly.
• **Mind:** mood changes are hormonal, not a personal weakness. Talk about it.

**HRT (hormone therapy)** can greatly reduce symptoms. It's safest when started within 10 years of menopause or before age 60. Discuss your personal history with a gynaecologist.

**Any bleeding after menopause must be checked by a doctor.**`,
    hi: `**मेनोपॉज़** की पुष्टि **12 महीने तक पीरियड न आने** के बाद होती है। भारत में यह आमतौर पर **45 से 52** साल के बीच होता है। इससे पहले के साल, यानी **पेरीमेनोपॉज़**, में हो सकता है:
• अनियमित पीरियड
• हॉट फ़्लैश, रात को पसीना
• नींद की कमी, मूड बदलना, भूलने की समस्या
• योनि में सूखापन, जोड़ों में दर्द

**लंबे समय की सेहत का ध्यान रखें:**
• **हड्डियाँ:** कैल्शियम (दूध, दही, रागी, तिल) + विटामिन D (सुबह की धूप), साथ में चलना या योग जैसे व्यायाम।
• **दिल:** हर साल BP, शुगर और कोलेस्ट्रॉल जाँचें।
• **मन:** मूड बदलना हार्मोनल है, कमज़ोरी नहीं। इसके बारे में बात करें।

**HRT (हार्मोन थेरेपी)** लक्षणों को काफ़ी कम कर सकती है। यह मेनोपॉज़ के 10 साल के अंदर या 60 से पहले शुरू करना सबसे सुरक्षित है। अपना इतिहास स्त्री रोग विशेषज्ञ से साझा करें।

**मेनोपॉज़ के बाद कोई भी ब्लीडिंग हो तो डॉक्टर से ज़रूर जाँच कराएँ।**`,
    chips: [{ en: 'Menopause module', hi: 'मेनोपॉज़ मॉड्यूल', link: '/learn/menopause' }],
  },
  {
    id: 'mood',
    keywords: ['anxiety', 'anxious', 'mood swing', 'sad', 'cry', 'crying', 'depressed', 'irritable', 'angry', 'stress', 'overwhelm', 'pms', 'pmdd', 'ghabrahat', 'gussa', 'udaas', 'tension', 'घबराहट', 'गुस्सा', 'उदास', 'तनाव', 'चिंता'],
    en: `What you're feeling is valid, and very common. Hormone shifts before a period, after childbirth, and during perimenopause directly affect **serotonin**, the brain's mood messenger.

**Try this right now (2 minutes):**
**5-4-3-2-1 grounding.** Name:
• 5 things you see
• 4 you can touch
• 3 you hear
• 2 you smell
• 1 you taste

It brings your mind back to the present.

**Helpful habits:**
• Remind yourself: *"This is a hormonal wave. It will pass."*
• Write it out in your **Journal**. Sakhi can help you spot patterns across your cycle.
• Movement, sunlight and regular sleep all lift mood.
• Talk to someone you trust, or share anonymously in **Community**.

**If low mood or anxiety lasts more than 2 weeks** or affects daily life, please reach out. **Tele-MANAS (14416)** is free and confidential. A counsellor in our **Doctors** directory can also help.`,
    hi: `आप जो महसूस कर रही हैं वह सही है — और बहुत आम है। पीरियड से पहले, प्रसव के बाद और पेरीमेनोपॉज़ में हार्मोन बदलाव सीधे **सेरोटोनिन** (मूड का संदेशवाहक) पर असर डालते हैं।

**अभी ये आज़माएँ (2 मिनट):**
**5-4-3-2-1 ग्राउंडिंग।** गिनें:
• 5 चीज़ें जो दिख रही हैं
• 4 जिन्हें छू सकती हैं
• 3 जो सुनाई दे रही हैं
• 2 जिनकी गंध आ रही है
• 1 जिसका स्वाद है

इससे मन वर्तमान में लौट आता है।

**मददगार आदतें:**
• ख़ुद से कहें: *"यह हार्मोन की लहर है — यह गुज़र जाएगी।"*
• अपनी **डायरी** में लिखें। सखी आपके चक्र के साथ पैटर्न पहचानने में मदद कर सकती है।
• व्यायाम, धूप और नियमित नींद से मूड बेहतर होता है।
• किसी भरोसेमंद व्यक्ति से बात करें, या **Community** में गुमनाम रूप से साझा करें।

**अगर उदासी या घबराहट 2 हफ़्ते से ज़्यादा रहे** या रोज़मर्रा पर असर डाले, तो मदद लें। **टेली-मानस (14416)** मुफ़्त और गोपनीय है। हमारी **Doctors** सूची में काउंसलर भी हैं।`,
    chips: [
      { en: 'Grounding exercise', hi: 'ग्राउंडिंग व्यायाम', link: '/wellness/relief' },
      { en: 'Write in journal', hi: 'डायरी लिखें', link: '/track/log' },
    ],
  },
  {
    id: 'sleep',
    keywords: ['sleep', 'insomnia', 'can\'t sleep', 'tired', 'fatigue', 'exhausted', 'neend', 'thakan', 'नींद', 'थकान'],
    en: `Poor sleep and tiredness often follow your cycle, worsening just before a period. They're also common in perimenopause. Low iron is another big cause in India.

**Tonight:**
• Keep the room cool and dark. Put screens away **45 minutes** before bed.
• Warm milk with a pinch of **jaiphal (nutmeg)** or haldi is a soothing ritual.
• Try the **Body Scan for Sleep** in Wellness → Mindfulness.
• Go to bed and wake up at the same time, even on weekends.

**If tiredness doesn't lift,** ask for a **haemoglobin and thyroid test**. Anaemia and thyroid problems are very common and easy to treat.`,
    hi: `नींद की कमी और थकान अक्सर चक्र के साथ चलती है और पीरियड से ठीक पहले बढ़ जाती है। पेरीमेनोपॉज़ में भी यह आम है। भारत में आयरन की कमी भी एक बड़ा कारण है।

**आज रात:**
• कमरा ठंडा और अँधेरा रखें। सोने से **45 मिनट** पहले स्क्रीन दूर रखें।
• चुटकी भर **जायफल** या हल्दी वाला गर्म दूध सुकून देता है।
• Wellness → Mindfulness में **Body Scan for Sleep** आज़माएँ।
• रोज़ एक ही समय पर सोएँ और उठें, छुट्टी के दिन भी।

**अगर थकान नहीं जाती,** तो **हीमोग्लोबिन और थायरॉइड टेस्ट** करवाएँ। एनीमिया और थायरॉइड बहुत आम हैं और आसानी से ठीक होते हैं।`,
    chips: [{ en: 'Sleep body scan', hi: 'नींद के लिए बॉडी स्कैन', link: '/wellness/mindfulness' }],
  },
  {
    id: 'fertility',
    keywords: ['pregnan', 'conceive', 'ovulation', 'fertile', 'fertility', 'ttc', 'infertility', 'baby', 'garbh', 'bachcha', 'गर्भ', 'बच्चा', 'ओव्यूलेशन'],
    en: `**Understanding your fertile window:**
• Ovulation usually happens about **14 days before your next period** (not always on day 14).
• The fertile window is the **5 days before ovulation plus ovulation day**.
• Signs of ovulation: clear, stretchy "egg-white" discharge and mild one-sided pain.

The **Tracker** estimates your fertile window from your logged cycles.

**Healthy preparation:**
• Start **folic acid** (400 mcg) at least 1 month before trying. It's free at PHCs.
• Keep a healthy weight, stop smoking and alcohol, and manage thyroid or sugar levels.

**When to see a doctor:**
• after **12 months** of trying (or **6 months if you're over 35**)
• sooner if periods are very irregular or you have PCOS or endometriosis

Infertility affects men too: about 40–50% of cases involve the male partner, so both partners should be tested.`,
    hi: `**अपनी फ़र्टाइल विंडो समझें:**
• ओव्यूलेशन आमतौर पर **अगले पीरियड से लगभग 14 दिन पहले** होता है (हमेशा 14वें दिन नहीं)।
• फ़र्टाइल विंडो है **ओव्यूलेशन से पहले के 5 दिन और ओव्यूलेशन का दिन**।
• ओव्यूलेशन के संकेत: साफ़, खिंचने वाला डिस्चार्ज और एक तरफ़ हल्का दर्द।

**ट्रैकर** आपके दर्ज चक्रों से फ़र्टाइल विंडो का अनुमान लगाता है।

**स्वस्थ तैयारी:**
• कोशिश शुरू करने से कम से कम 1 महीना पहले **फ़ोलिक एसिड** (400 mcg) लें — PHC में मुफ़्त।
• स्वस्थ वज़न रखें, धूम्रपान और शराब छोड़ें, थायरॉइड और शुगर नियंत्रित रखें।

**डॉक्टर से कब मिलें:**
• **12 महीने** कोशिश के बाद (या **35 से ऊपर हों तो 6 महीने**)
• पीरियड बहुत अनियमित हों या PCOS/एंडोमेट्रियोसिस हो तो पहले ही

बांझपन पुरुषों में भी होता है: लगभग 40–50% मामलों में पुरुष साथी शामिल होता है, इसलिए दोनों की जाँच होनी चाहिए।`,
    chips: [{ en: 'See my fertile window', hi: 'मेरी फ़र्टाइल विंडो', link: '/track' }],
  },
  {
    id: 'sti',
    keywords: ['std', 'sti', 'infection', 'discharge', 'smell', 'burning urine', 'uti', 'white discharge', 'safed pani', 'leucorrhoea', 'hpv', 'hiv', 'सफ़ेद पानी', 'संक्रमण', 'जलन'],
    en: `Some vaginal discharge is **normal and healthy**. It's clear or white, changes through the cycle, and has a mild smell.

**See a doctor if you notice:**
• thick, curd-like discharge with itching (possible yeast infection)
• grey, green or yellow discharge with a fishy or strong smell
• burning while urinating, or needing to pass urine very often (possible UTI)
• sores, blisters, warts, or pelvic pain

**Good to know:**
• **Sexually transmitted infections (STIs)** are common and most are easily treated. Condoms reduce risk.
• The **HPV vaccine** protects against cervical cancer and is best given at ages 9–14.
• Testing and treatment are **free and confidential** at government **Suraksha Clinics** (STI/RTI clinics) in district hospitals.
• **Don't self-medicate or douche.** Get the right diagnosis first.`,
    hi: `कुछ योनि स्राव (डिस्चार्ज) **सामान्य और स्वस्थ** है। यह साफ़ या सफ़ेद होता है, चक्र के साथ बदलता है, और हल्की गंध होती है।

**डॉक्टर से मिलें अगर दिखे:**
• खुजली के साथ गाढ़ा, दही जैसा डिस्चार्ज (संभवतः फ़ंगल इन्फ़ेक्शन)
• तेज़ या मछली जैसी गंध के साथ भूरा, हरा या पीला डिस्चार्ज
• पेशाब में जलन या बार-बार पेशाब (संभवतः UTI)
• घाव, छाले, मस्से या पेट के निचले हिस्से में दर्द

**ज़रूरी बातें:**
• **यौन संचारित संक्रमण (STI)** आम हैं और ज़्यादातर आसानी से ठीक होते हैं। कंडोम जोखिम कम करता है।
• **HPV वैक्सीन** सर्वाइकल कैंसर से बचाती है और 9–14 साल की उम्र में सबसे अच्छी है।
• ज़िला अस्पतालों के **सुरक्षा क्लिनिक** (STI/RTI क्लिनिक) में जाँच और इलाज **मुफ़्त और गोपनीय** है।
• **ख़ुद से दवा या डूशिंग न करें** — पहले सही जाँच कराएँ।`,
    chips: [{ en: 'Ask an expert anonymously', hi: 'गुमनाम सवाल पूछें', link: '/ask' }],
  },
  {
    id: 'nutrition',
    keywords: ['diet', 'food', 'eat', 'nutrition', 'iron', 'anemia', 'anaemia', 'khana', 'khoon ki kami', 'weak', 'kamzori', 'खाना', 'आहार', 'खून की कमी', 'कमज़ोरी'],
    en: `**Over half of Indian women are anaemic.** Food is the first line of defence, especially during periods.

**Iron:**
• palak, methi, bathua, sarson saag
• gur (jaggery), dates, raisins
• chana, rajma, masoor dal
• ragi, bajra
• eggs, fish, chicken, if you eat them

**Boost absorption:**
• Add vitamin C with meals: amla, lemon, guava, oranges, tomatoes.
• Keep **tea and coffee 1 hour away** from meals.

**Calcium:** milk, curd, paneer, ragi, til (sesame).

**For cramps and bloating:** reduce salt, packaged snacks and excess sugar before your period. Ginger, ajwain and saunf help digestion.

**Free iron-folic acid (IFA)** tablets are available for girls and women through schools (WIFS), Anganwadis and PHCs.`,
    hi: `**आधी से ज़्यादा भारतीय महिलाओं में खून की कमी (एनीमिया) है।** भोजन बचाव का पहला तरीका है, ख़ासकर पीरियड के दौरान।

**आयरन:**
• पालक, मेथी, बथुआ, सरसों का साग
• गुड़, खजूर, किशमिश
• चना, राजमा, मसूर दाल
• रागी, बाजरा
• अंडा, मछली, चिकन (अगर खाती हैं)

**सोखने की क्षमता बढ़ाएँ:**
• खाने के साथ विटामिन C लें: आँवला, नींबू, अमरूद, संतरा, टमाटर।
• **चाय-कॉफ़ी खाने से 1 घंटा दूर** रखें।

**कैल्शियम:** दूध, दही, पनीर, रागी, तिल।

**ऐंठन और पेट फूलने के लिए:** पीरियड से पहले नमक, पैकेट वाले स्नैक्स और ज़्यादा चीनी कम करें। अदरक, अजवाइन और सौंफ पाचन में मदद करते हैं।

स्कूल (WIFS), आंगनवाड़ी और PHC से लड़कियों और महिलाओं को **मुफ़्त आयरन-फ़ोलिक एसिड (IFA)** गोलियाँ मिलती हैं।`,
    chips: [{ en: 'Nutrition module', hi: 'पोषण मॉड्यूल', link: '/learn/nutrition-anaemia' }],
  },
  {
    id: 'supporter',
    keywords: ['my wife', 'my sister', 'my mother', 'girlfriend', 'partner', 'how can i help', 'as a man', 'brother', 'father', 'husband', 'patni', 'behen', 'maa', 'पत्नी', 'बहन', 'माँ'],
    en: `Thank you for wanting to support her. That alone breaks a lot of stigma.

**How you can help:**
• **Learn the basics.** Periods, PCOS and menopause are normal biology, not "impurity". The **For Supporters** module in Learn is a good start.
• **Ask, don't assume.** "Do you need anything — a hot-water bottle, rest, food?"
• **Make it easy.** Keep pads at home, buy them without awkwardness, and take on chores on hard days.
• **Take symptoms seriously.** Severe pain, heavy bleeding or low mood deserve a doctor, not "adjust kar lo".
• **Challenge myths at home.** Not entering the kitchen, not touching pickle, isolation: none of this has a scientific basis.

Supporters can also join **Volunteer** drives to distribute pads and run awareness sessions.`,
    hi: `उनका साथ देना चाहने के लिए धन्यवाद — इतना ही बहुत सा कलंक तोड़ देता है।

**आप कैसे मदद कर सकते हैं:**
• **बुनियादी बातें जानें।** पीरियड, PCOS और मेनोपॉज़ सामान्य जीव-विज्ञान हैं, "अशुद्धि" नहीं। Learn में **For Supporters** मॉड्यूल से शुरुआत करें।
• **पूछें, अंदाज़ा न लगाएँ।** "कुछ चाहिए — गर्म पानी की बोतल, आराम, खाना?"
• **आसान बनाएँ।** घर में पैड रखें, बिना झिझक ख़रीदें, मुश्किल दिनों में घर के काम संभालें।
• **लक्षणों को गंभीरता से लें।** तेज़ दर्द, भारी ब्लीडिंग या उदासी में डॉक्टर ज़रूरी है, "एडजस्ट कर लो" नहीं।
• **घर में मिथक तोड़ें।** रसोई में न जाना, अचार न छूना, अलग रखना — इनका कोई वैज्ञानिक आधार नहीं है।

साथी **Volunteer** अभियानों में पैड बाँटने और जागरूकता सत्र चलाने में भी जुड़ सकते हैं।`,
    chips: [{ en: 'Module for supporters', hi: 'साथियों के लिए मॉड्यूल', link: '/learn/supporters' }],
  },
  {
    id: 'myths',
    keywords: ['myth', 'pickle', 'achar', 'kitchen', 'temple', 'mandir', 'impure', 'ashuddh', 'bath during period', 'hair wash', 'अचार', 'मंदिर', 'अशुद्ध', 'नहाना'],
    en: `Let's clear up some common myths:

• ❌ *"Touching pickle spoils it."* ✅ **False.** Period blood has no effect on food.
• ❌ *"Don't bathe or wash hair during periods."* ✅ **Bathing is healthy.** Warm water even eases cramps.
• ❌ *"Periods are impure blood."* ✅ It's the normal uterine lining, the same healthy tissue that nourishes a pregnancy.
• ❌ *"Exercise is harmful during periods."* ✅ Gentle movement **reduces** pain and bloating.
• ❌ *"You can't get pregnant during your period."* ✅ It's less likely, but possible, especially with short cycles.

Swipe through more in **Myth vs Fact**.`,
    hi: `आइए कुछ आम मिथक तोड़ें:

• ❌ *"अचार छूने से ख़राब हो जाता है।"* ✅ **ग़लत।** पीरियड का खून भोजन पर कोई असर नहीं डालता।
• ❌ *"पीरियड में नहाना या बाल धोना नहीं चाहिए।"* ✅ **नहाना स्वस्थ है** — गर्म पानी ऐंठन भी कम करता है।
• ❌ *"पीरियड अशुद्ध खून है।"* ✅ यह गर्भाशय की सामान्य परत है, वही स्वस्थ ऊतक जो गर्भावस्था को पोषण देता है।
• ❌ *"पीरियड में व्यायाम नुकसानदायक है।"* ✅ हल्का व्यायाम दर्द और पेट फूलना **कम** करता है।
• ❌ *"पीरियड के दौरान गर्भ नहीं ठहर सकता।"* ✅ संभावना कम है पर हो सकता है, ख़ासकर छोटे चक्र में।

**Myth vs Fact** में और कार्ड देखें।`,
    chips: [{ en: 'Myth vs Fact', hi: 'मिथक बनाम तथ्य', link: '/learn/myths' }],
  },
  {
    id: 'doctor',
    keywords: ['doctor', 'gynaec', 'gynec', 'appointment', 'consult', 'specialist', 'clinic', 'hospital', 'phc', 'asha', 'daktar', 'डॉक्टर', 'अस्पताल', 'आशा'],
    en: `Here's how Vijayaa can connect you to care:

• **Video consult:** book a verified gynaecologist, endocrinologist, nutritionist or counsellor. Many offer **free consults for rural users**. Go to **Doctors**.
• **Find Care map:** nearby PHCs, hospitals, pharmacies and ₹1 pad centres.
• **ASHA / ANM didi:** in villages, request a call-back from your local health worker. Go to **Rural Help**.
• **Health Report:** download a PDF of your cycle and symptom history, or share it with your doctor before the visit.`,
    hi: `विजया आपको देखभाल से ऐसे जोड़ सकता है:

• **वीडियो परामर्श:** सत्यापित स्त्री रोग विशेषज्ञ, एंडोक्राइनोलॉजिस्ट, पोषण विशेषज्ञ या काउंसलर बुक करें। कई **ग्रामीण उपयोगकर्ताओं के लिए मुफ़्त** परामर्श देते हैं। देखें **Doctors**।
• **Find Care नक्शा:** नज़दीकी PHC, अस्पताल, दवा दुकानें और ₹1 पैड केंद्र।
• **आशा / ANM दीदी:** गाँव में अपनी स्वास्थ्य कार्यकर्ता से कॉल-बैक माँगें। देखें **Rural Help**।
• **हेल्थ रिपोर्ट:** अपने चक्र और लक्षणों की PDF डाउनलोड करें, या मुलाक़ात से पहले डॉक्टर के साथ शेयर करें।`,
    chips: [
      { en: 'Book a doctor', hi: 'डॉक्टर बुक करें', link: '/doctors' },
      { en: 'Request ASHA call', hi: 'आशा कॉल माँगें', link: '/rural' },
    ],
  },
  {
    id: 'greeting',
    keywords: ['hello', 'hi ', 'hey', 'namaste', 'namaskar', 'good morning', 'kaise ho', 'नमस्ते', 'नमस्कार'],
    en: `Namaste! 🌸 I'm **Sakhi**, your Vijayaa companion. You can talk to me about anything: periods, pain, PCOS, pregnancy, menopause, mood, or how to support someone you love. It's private and judgement-free.

What's on your mind today?`,
    hi: `नमस्ते! 🌸 मैं **सखी** हूँ, आपकी विजया साथी। आप मुझसे किसी भी बारे में बात कर सकती हैं: पीरियड, दर्द, PCOS, गर्भावस्था, मेनोपॉज़, मूड, या किसी अपने का साथ कैसे दें। यह निजी है, बिना किसी झिझक के।

आज आपके मन में क्या है?`,
  },
];

const FALLBACK = {
  en: `Thank you for sharing that with me. I want to make sure I give you safe, useful information. Could you tell me a little more?

For example:
• what symptom you're feeling
• how long it has been going on
• where you are in your cycle or life stage

**Meanwhile, Vijayaa can help with:**
• **Tracker:** log periods, symptoms and mood to spot patterns.
• **Learn:** short, doctor-reviewed lessons in Hindi and English.
• **Doctors / Find Care:** connect with a verified doctor, PHC or ASHA didi.

*I'm a companion, not a doctor. For a diagnosis, please consult a qualified health professional.*`,
  hi: `मुझसे साझा करने के लिए धन्यवाद। मैं आपको सुरक्षित और काम की जानकारी देना चाहती हूँ। क्या आप थोड़ा और बता सकती हैं?

जैसे:
• आपको कौन सा लक्षण है
• कब से है
• आप अपने चक्र या जीवन के किस चरण में हैं

**तब तक विजया इनमें मदद कर सकता है:**
• **ट्रैकर:** पैटर्न देखने के लिए पीरियड, लक्षण और मूड दर्ज करें।
• **Learn:** डॉक्टर द्वारा जाँचे गए छोटे पाठ, हिंदी और अंग्रेज़ी में।
• **Doctors / Find Care:** सत्यापित डॉक्टर, PHC या आशा दीदी से जुड़ें।

*मैं साथी हूँ, डॉक्टर नहीं। निदान के लिए कृपया योग्य स्वास्थ्य विशेषज्ञ से सलाह लें।*`,
};

const HINGLISH_HINTS = ['hai', 'nahi', 'mujhe', 'kya', 'kaise', 'dard', 'kyun', 'bahut', 'raha', 'rahi', 'mera', 'meri', 'ho raha'];

export function detectLang(text: string, preferred: Lang = 'en'): Lang {
  if (/[ऀ-ॿ]/.test(text)) return 'hi';
  const words = text.toLowerCase().split(/\s+/);
  const hits = words.filter((w) => HINGLISH_HINTS.includes(w)).length;
  if (hits >= 2) return 'hi';
  return preferred;
}

function score(text: string, intent: Intent): number {
  let s = 0;
  for (const k of intent.keywords) if (text.includes(k)) s += k.length > 5 ? 2 : 1;
  return s;
}

export interface RuleReply {
  reply: string;
  intent: string;
  chips: { label: string; link?: string }[];
  urgent: boolean;
}

export function isRedFlag(message: string): boolean {
  const t = ` ${message.toLowerCase()} `;
  return RED_FLAG.keywords.some((k) => t.includes(k));
}

export function ruleReply(message: string, preferred: Lang = 'en'): RuleReply {
  const lang = detectLang(message, preferred);
  const t = ` ${message.toLowerCase()} `;
  const mapChips = (i: Intent) => (i.chips ?? []).map((c) => ({ label: c[lang], link: c.link }));

  if (isRedFlag(message)) {
    return { reply: RED_FLAG[lang], intent: RED_FLAG.id, chips: mapChips(RED_FLAG), urgent: true };
  }

  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const s = score(t, intent);
    if (s > bestScore) {
      best = intent;
      bestScore = s;
    }
  }
  if (best) return { reply: best[lang], intent: best.id, chips: mapChips(best), urgent: false };
  return { reply: FALLBACK[lang], intent: 'fallback', chips: [], urgent: false };
}

// ─────────── Lexicon sentiment (fallback for journal mood scoring) ───────────

const POS = ['happy', 'calm', 'good', 'great', 'better', 'relaxed', 'grateful', 'peaceful', 'energetic', 'hopeful', 'loved', 'proud', 'strong', 'rested', 'joy', 'khush', 'accha', 'achha', 'shanti', 'खुश', 'अच्छा', 'शांत', 'बेहतर'];
const NEG = ['sad', 'anxious', 'angry', 'tired', 'exhausted', 'pain', 'cry', 'cried', 'stressed', 'worried', 'lonely', 'irritable', 'awful', 'bad', 'worse', 'hopeless', 'scared', 'overwhelmed', 'udaas', 'dukhi', 'gussa', 'thaka', 'dard', 'pareshan', 'उदास', 'दुखी', 'गुस्सा', 'दर्द', 'परेशान', 'थकी'];

export function lexiconSentiment(text: string): { score: number; label: string } {
  const words = text.toLowerCase().split(/[^a-zऀ-ॿ]+/).filter(Boolean);
  let p = 0;
  let n = 0;
  for (const w of words) {
    if (POS.some((x) => w.startsWith(x))) p++;
    if (NEG.some((x) => w.startsWith(x))) n++;
  }
  const total = p + n;
  const score = total === 0 ? 0 : Math.round(((p - n) / total) * 100) / 100;
  const label = score > 0.3 ? 'positive' : score < -0.3 ? 'low' : 'mixed';
  return { score, label };
}
