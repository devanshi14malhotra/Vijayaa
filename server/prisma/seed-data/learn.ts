import type { LifeStage } from '@prisma/client';

export interface QuizQ {
  qEn: string;
  qHi: string;
  options: { en: string; hi: string }[];
  answer: number;
}
export interface ArticleSeed {
  slug: string;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  bodyEn: string;
  bodyHi: string;
  readMins: number;
  tags: string[];
  quiz?: QuizQ[];
}
export interface ModuleSeed {
  slug: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  icon: string;
  color: string;
  stages: LifeStage[];
  articles: ArticleSeed[];
}

const ALL: LifeStage[] = ['PRE_MENARCHE', 'MENSTRUATING', 'TRYING_TO_CONCEIVE', 'PREGNANT_POSTPARTUM', 'PERIMENOPAUSE', 'MENOPAUSE', 'SUPPORTER'];

export const MODULES: ModuleSeed[] = [
  {
    slug: 'menstruation-basics',
    titleEn: 'Menstruation Basics',
    titleHi: 'मासिक धर्म की बुनियादी बातें',
    descEn: 'What a period is, why it happens, and what a healthy cycle looks like.',
    descHi: 'पीरियड क्या है, क्यों होता है, और स्वस्थ चक्र कैसा होता है।',
    icon: 'Droplet',
    color: '#BE185D',
    stages: ALL,
    articles: [
      {
        slug: 'what-is-a-period',
        titleEn: 'What is a period?',
        titleHi: 'पीरियड क्या है?',
        summaryEn: 'The simple science of the monthly cycle — no shame, just biology.',
        summaryHi: 'मासिक चक्र का आसान विज्ञान — कोई शर्म नहीं, सिर्फ़ जीव-विज्ञान।',
        readMins: 4,
        tags: ['periods', 'basics', 'cycle'],
        bodyEn: `Every month, the body prepares for a possible pregnancy. The lining of the **uterus** (womb) thickens, like a soft cushion. If no pregnancy happens, this lining is not needed. It leaves the body through the vagina as blood and tissue. That is a **period** (menstruation).

## The four phases of a cycle

1. **Menstrual phase (days 1–5):** bleeding happens as the lining sheds.
2. **Follicular phase:** estrogen rises and an egg matures in the ovary. Energy and mood often improve.
3. **Ovulation (around the middle of the cycle):** an egg is released. This is the most fertile time.
4. **Luteal phase:** progesterone rises. If there's no pregnancy, hormones fall. Some people feel PMS: bloating, mood changes, tender breasts.

## What is "normal"?

- **Cycle length:** 21–35 days in adults, and 21–45 days in the first few years after periods start.
- **Bleeding:** 2–7 days.
- **Blood loss:** about 30–80 ml in total. That's usually 3–6 pads a day on heavier days.
- **Colour:** bright red, dark red, or brown are all normal.

## Periods are not impure

Period blood is the same healthy tissue that would nourish a baby. It is **not dirty or impure**. There is no scientific reason to keep anyone out of the kitchen, temple, school, or family life during their period.

> Track your period in Vijayaa to learn your own pattern. Every body is a little different.`,
        bodyHi: `हर महीने शरीर संभावित गर्भावस्था के लिए तैयारी करता है। **गर्भाशय** की परत एक नरम गद्दी की तरह मोटी होती है। अगर गर्भ नहीं ठहरता, तो इस परत की ज़रूरत नहीं रहती। यह खून और ऊतक के रूप में योनि से बाहर निकलती है। इसे ही **पीरियड** (मासिक धर्म) कहते हैं।

## चक्र के चार चरण

1. **मासिक चरण (दिन 1–5):** परत निकलने से ब्लीडिंग होती है।
2. **फ़ॉलिक्युलर चरण:** एस्ट्रोजन बढ़ता है और अंडाशय में अंडा परिपक्व होता है। अक्सर ऊर्जा और मूड बेहतर होते हैं।
3. **ओव्यूलेशन (चक्र के बीच में):** अंडा निकलता है। यह सबसे फ़र्टाइल समय है।
4. **ल्यूटियल चरण:** प्रोजेस्टेरोन बढ़ता है। गर्भ न ठहरे तो हार्मोन गिरते हैं। कुछ लोगों को PMS होता है: पेट फूलना, मूड बदलना, स्तनों में दर्द।

## "सामान्य" क्या है?

- **चक्र की लंबाई:** वयस्कों में 21–35 दिन, और पीरियड शुरू होने के पहले कुछ सालों में 21–45 दिन।
- **ब्लीडिंग:** 2–7 दिन।
- **खून की मात्रा:** कुल लगभग 30–80 ml। भारी दिनों में आमतौर पर दिन में 3–6 पैड।
- **रंग:** चमकीला लाल, गहरा लाल या भूरा, सब सामान्य हैं।

## पीरियड अशुद्ध नहीं है

पीरियड का खून वही स्वस्थ ऊतक है जो बच्चे को पोषण देता। यह **गंदा या अशुद्ध नहीं** है। पीरियड के दौरान किसी को रसोई, मंदिर, स्कूल या परिवार से दूर रखने का कोई वैज्ञानिक कारण नहीं है।

> विजया में अपना पीरियड ट्रैक करें और अपना पैटर्न समझें। हर शरीर थोड़ा अलग होता है।`,
        quiz: [
          { qEn: 'What is a normal adult cycle length?', qHi: 'वयस्कों में सामान्य चक्र कितने दिन का होता है?', options: [{ en: '10–15 days', hi: '10–15 दिन' }, { en: '21–35 days', hi: '21–35 दिन' }, { en: '50–60 days', hi: '50–60 दिन' }], answer: 1 },
          { qEn: 'Is period blood impure?', qHi: 'क्या पीरियड का खून अशुद्ध है?', options: [{ en: 'Yes', hi: 'हाँ' }, { en: 'No — it is healthy uterine lining', hi: 'नहीं — यह गर्भाशय की स्वस्थ परत है' }], answer: 1 },
        ],
      },
      {
        slug: 'pms-and-your-hormones',
        titleEn: 'PMS, PMDD and your hormones',
        titleHi: 'PMS, PMDD और आपके हार्मोन',
        summaryEn: 'Why you may feel different in the days before your period, and what helps.',
        summaryHi: 'पीरियड से पहले के दिनों में आप अलग क्यों महसूस करती हैं, और क्या मदद करता है।',
        readMins: 5,
        tags: ['pms', 'mood', 'hormones'],
        bodyEn: `**Premenstrual syndrome (PMS)** is a set of physical and emotional changes. They show up 5–10 days before a period and ease once bleeding starts. Up to **3 in 4** menstruating people notice some PMS.

## Common signs
- Bloating, breast tenderness, headaches
- Acne flare-ups, food cravings
- Irritability, sadness, anxiety, crying easily
- Trouble sleeping or feeling very tired

## Why it happens
After ovulation, estrogen and progesterone rise and then fall sharply. These shifts affect **serotonin**, the brain's mood messenger. They also affect how the body holds water.

## What helps
- **Move:** a 20–30 minute walk, yoga or dancing releases feel-good endorphins.
- **Eat steady:** regular meals with dal, whole grains and vegetables. Cut down salt, sugar and caffeine in PMS week.
- **Calcium and magnesium:** curd, ragi, til, bananas and leafy greens may reduce symptoms.
- **Sleep:** 7–8 hours, with a regular bedtime.
- **Name it:** write in your journal, *"This is PMS. It will pass in a few days."*

## When it's more than PMS
**PMDD (premenstrual dysphoric disorder)** is a severe form. It brings intense depression, hopelessness, rage or anxiety that disrupts work and relationships every cycle. PMDD is a real medical condition and it is treatable. Please speak to a doctor or counsellor.

> Vijayaa's insights can show if your mood dips follow your cycle. That's helpful information to share with a doctor.`,
        bodyHi: `**प्रीमेंस्ट्रुअल सिंड्रोम (PMS)** शारीरिक और भावनात्मक बदलावों का समूह है। ये पीरियड से 5–10 दिन पहले दिखते हैं और ब्लीडिंग शुरू होते ही कम हो जाते हैं। लगभग **4 में से 3** लोगों को कुछ PMS होता है।

## आम संकेत
- पेट फूलना, स्तनों में दर्द, सिरदर्द
- मुँहासे बढ़ना, खाने की तलब
- चिड़चिड़ापन, उदासी, घबराहट, जल्दी रोना आना
- नींद न आना या बहुत थकान

## यह क्यों होता है
ओव्यूलेशन के बाद एस्ट्रोजन और प्रोजेस्टेरोन बढ़ते हैं और फिर तेज़ी से गिरते हैं। ये बदलाव **सेरोटोनिन** (मूड का संदेशवाहक) पर असर डालते हैं। इनसे शरीर में पानी रुकने पर भी असर पड़ता है।

## क्या मदद करता है
- **चलें-फिरें:** 20–30 मिनट टहलना, योग या नाचना अच्छा महसूस कराने वाले एंडोर्फ़िन छोड़ता है।
- **नियमित भोजन:** दाल, साबुत अनाज और सब्ज़ियों के साथ समय पर खाना। PMS वाले हफ़्ते में नमक, चीनी और कैफ़ीन कम करें।
- **कैल्शियम और मैग्नीशियम:** दही, रागी, तिल, केला और हरी सब्ज़ियाँ लक्षण कम कर सकती हैं।
- **नींद:** 7–8 घंटे, सोने के नियमित समय के साथ।
- **पहचानें:** डायरी में लिखें, *"यह PMS है। कुछ दिनों में गुज़र जाएगा।"*

## जब यह PMS से ज़्यादा हो
**PMDD (प्रीमेंस्ट्रुअल डिस्फ़ोरिक डिसऑर्डर)** इसका गंभीर रूप है। इसमें हर चक्र में तेज़ उदासी, निराशा, गुस्सा या घबराहट होती है जो काम और रिश्तों को बिगाड़ती है। PMDD एक वास्तविक चिकित्सीय स्थिति है और इसका इलाज संभव है। कृपया डॉक्टर या काउंसलर से बात करें।

> विजया की इनसाइट्स दिखा सकती हैं कि क्या आपका मूड चक्र के साथ गिरता है। यह डॉक्टर के साथ साझा करने लायक जानकारी है।`,
      },
    ],
  },
  {
    slug: 'first-period',
    titleEn: 'First Period Guide',
    titleHi: 'पहला पीरियड गाइड',
    descEn: 'For girls aged 9–15 and their parents — getting ready without fear.',
    descHi: '9–15 साल की लड़कियों और उनके माता-पिता के लिए — बिना डर के तैयारी।',
    icon: 'Sparkles',
    color: '#DB2777',
    stages: ['PRE_MENARCHE', 'SUPPORTER', 'MENSTRUATING'],
    articles: [
      {
        slug: 'getting-ready-for-your-first-period',
        titleEn: 'Getting ready for your first period',
        titleHi: 'अपने पहले पीरियड के लिए तैयार होना',
        summaryEn: 'Signs it\'s coming, what to keep in your school bag, and what to do if it starts at school.',
        summaryHi: 'आने के संकेत, स्कूल बैग में क्या रखें, और स्कूल में शुरू हो जाए तो क्या करें।',
        readMins: 4,
        tags: ['first period', 'menarche', 'school'],
        bodyEn: `Your first period is a sign that your body is growing up healthy. It is nothing to be scared or ashamed of. Every woman you know has been through it.

## Signs it may be coming soon
- Your breasts started developing about **2 years ago**.
- Hair has grown under your arms and around your private parts.
- You notice white or clear **discharge** in your underwear. This often starts 6–12 months before the first period.

## Make a "period kit" for your school bag
- 2–3 sanitary pads in a small pouch
- A spare pair of underwear
- A small packet of tissues or wipes
- A paper bag to wrap a used pad

## If your period starts at school
1. Stay calm. It usually starts slowly, with just a few drops.
2. Go to the washroom and put on a pad.
3. If you don't have one, ask a female teacher, the school nurse, or a friend. **Many schools keep free pads** under government schemes.
4. If you have no pad at all, fold toilet paper or a clean cloth as a temporary pad.
5. If a stain shows, tie a sweater around your waist. It happens to everyone!

## How to use a pad
Remove the backing strip. Stick the pad to the inside of your underwear and fold the wings around the sides. Change it every **4–6 hours**. Wrap the used pad in paper and put it in the dustbin. Never flush it.

> You can ask Sakhi any question, any time. There's no such thing as a silly question.`,
        bodyHi: `आपका पहला पीरियड इस बात का संकेत है कि आपका शरीर स्वस्थ रूप से बड़ा हो रहा है। इसमें डरने या शर्माने की कोई बात नहीं है। आप जिन भी महिलाओं को जानती हैं, सब इससे गुज़री हैं।

## जल्द आने के संकेत
- लगभग **2 साल पहले** स्तनों का विकास शुरू हुआ।
- बगल और गुप्तांगों के आसपास बाल आ गए हैं।
- अंडरवियर में सफ़ेद या साफ़ **डिस्चार्ज** दिखता है। यह अक्सर पहले पीरियड से 6–12 महीने पहले शुरू होता है।

## स्कूल बैग के लिए "पीरियड किट" बनाएँ
- छोटी थैली में 2–3 सैनिटरी पैड
- एक अतिरिक्त अंडरवियर
- टिश्यू या वाइप्स का छोटा पैकेट
- इस्तेमाल किया पैड लपेटने के लिए काग़ज़ की थैली

## अगर स्कूल में पीरियड शुरू हो जाए
1. शांत रहें। यह आमतौर पर धीरे-धीरे, कुछ बूँदों से शुरू होता है।
2. वॉशरूम जाएँ और पैड लगाएँ।
3. पैड न हो तो किसी महिला टीचर, स्कूल नर्स या सहेली से माँगें। सरकारी योजनाओं के तहत **कई स्कूलों में मुफ़्त पैड** रखे जाते हैं।
4. बिल्कुल पैड न हो तो टॉयलेट पेपर या साफ़ कपड़ा मोड़कर अस्थायी पैड बनाएँ।
5. दाग़ दिखे तो कमर पर स्वेटर बाँध लें। ऐसा सबके साथ होता है!

## पैड कैसे लगाएँ
पीछे की पट्टी हटाएँ। पैड को अंडरवियर के अंदर चिपकाएँ और पंखों को किनारों पर मोड़ें। हर **4–6 घंटे** में बदलें। इस्तेमाल किया पैड काग़ज़ में लपेटकर कूड़ेदान में डालें। कभी फ़्लश न करें।

> आप सखी से कोई भी सवाल, कभी भी पूछ सकती हैं। कोई सवाल बेवकूफ़ी भरा नहीं होता।`,
        quiz: [
          { qEn: 'How often should you change a pad?', qHi: 'पैड कितनी देर में बदलना चाहिए?', options: [{ en: 'Once a day', hi: 'दिन में एक बार' }, { en: 'Every 4–6 hours', hi: 'हर 4–6 घंटे' }, { en: 'Only when full', hi: 'सिर्फ़ भरने पर' }], answer: 1 },
          { qEn: 'Should a used pad be flushed?', qHi: 'क्या इस्तेमाल किया पैड फ़्लश करना चाहिए?', options: [{ en: 'Yes', hi: 'हाँ' }, { en: 'No — wrap it and put in a dustbin', hi: 'नहीं — लपेटकर कूड़ेदान में डालें' }], answer: 1 },
        ],
      },
      {
        slug: 'talking-to-your-daughter',
        titleEn: 'For parents: talking to your daughter',
        titleHi: 'माता-पिता के लिए: बेटी से बात करना',
        summaryEn: '71% of Indian girls know nothing about periods before their first one. You can change that.',
        summaryHi: '71% भारतीय लड़कियों को पहले पीरियड से पहले इसकी कोई जानकारी नहीं होती। आप इसे बदल सकते हैं।',
        readMins: 4,
        tags: ['parents', 'first period', 'supporters'],
        bodyEn: `Studies show that **about 71% of girls in India** have no knowledge of menstruation before their first period. Many think they are sick or injured. A calm conversation from a parent can turn fear into confidence.

## When to talk
Start around **age 8–9**, before the first period. Short, repeated conversations work better than one big "talk".

## What to say
- "Periods are a normal, healthy part of growing up. They mean your body is working well."
- "It's not dirty, and you never have to hide it from me."
- Explain the basics: what a pad is, how often to change it, and that some cramps are normal.
- "If anything worries you — pain, heavy bleeding, anything — come to me."

## Fathers matter too
Dads, brothers and male guardians can buy pads without embarrassment. They can keep a hot-water bottle ready and treat periods as a normal topic at home. This sends a powerful message: *there is nothing to be ashamed of.*

## Break the myths at home
Don't stop her from going to school, playing sports, bathing, or entering the kitchen. These restrictions have no scientific basis. They harm girls' education and self-esteem.

## Practical support
- Keep pads at home and in her school bag.
- Make sure the toilet has water, soap and a dustbin.
- Ask her school whether free pads are available under the **Menstrual Hygiene Scheme**.

> Share Vijayaa's First Period Guide with her. It's written for young readers in Hindi and English.`,
        bodyHi: `अध्ययन बताते हैं कि भारत में **लगभग 71% लड़कियों** को पहले पीरियड से पहले मासिक धर्म की कोई जानकारी नहीं होती। कई सोचती हैं कि वे बीमार या घायल हैं। माता-पिता की एक शांत बातचीत डर को भरोसे में बदल सकती है।

## कब बात करें
पहले पीरियड से पहले, **8–9 साल** की उम्र से शुरू करें। एक बड़ी "बातचीत" से बेहतर हैं छोटी, बार-बार की बातें।

## क्या कहें
- "पीरियड बड़े होने का सामान्य, स्वस्थ हिस्सा है। इसका मतलब है तुम्हारा शरीर ठीक से काम कर रहा है।"
- "यह गंदा नहीं है, और तुम्हें मुझसे इसे कभी छिपाना नहीं है।"
- बुनियादी बातें समझाएँ: पैड क्या है, कितनी बार बदलना है, और थोड़ा दर्द सामान्य है।
- "कुछ भी परेशान करे — दर्द, ज़्यादा ब्लीडिंग, कुछ भी — मेरे पास आना।"

## पिता भी मायने रखते हैं
पिता, भाई और पुरुष अभिभावक बिना झिझक पैड ख़रीद सकते हैं। वे गर्म पानी की बोतल तैयार रख सकते हैं और घर में पीरियड को सामान्य विषय बना सकते हैं। इससे मज़बूत संदेश जाता है: *इसमें शर्म की कोई बात नहीं।*

## घर में मिथक तोड़ें
उसे स्कूल जाने, खेलने, नहाने या रसोई में जाने से न रोकें। इन पाबंदियों का कोई वैज्ञानिक आधार नहीं है। ये लड़कियों की पढ़ाई और आत्मसम्मान को नुकसान पहुँचाती हैं।

## व्यावहारिक सहयोग
- घर और उसके स्कूल बैग में पैड रखें।
- पक्का करें कि शौचालय में पानी, साबुन और कूड़ेदान हो।
- स्कूल से पूछें कि क्या **मासिक धर्म स्वच्छता योजना** के तहत मुफ़्त पैड मिलते हैं।

> विजया की पहला पीरियड गाइड उसके साथ साझा करें। यह छोटे पाठकों के लिए हिंदी और अंग्रेज़ी में लिखी है।`,
      },
    ],
  },
  {
    slug: 'hygiene-products',
    titleEn: 'Hygiene & Period Products',
    titleHi: 'स्वच्छता और पीरियड प्रोडक्ट',
    descEn: 'Pads, cloth, cups and more — safe use, low-cost options and disposal.',
    descHi: 'पैड, कपड़ा, कप और भी — सुरक्षित इस्तेमाल, सस्ते विकल्प और निपटान।',
    icon: 'ShieldCheck',
    color: '#0F766E',
    stages: ['PRE_MENARCHE', 'MENSTRUATING', 'SUPPORTER', 'PERIMENOPAUSE'],
    articles: [
      {
        slug: 'choosing-a-period-product',
        titleEn: 'Choosing a period product that works for you',
        titleHi: 'अपने लिए सही पीरियड प्रोडक्ट चुनना',
        summaryEn: 'An honest comparison of pads, cloth, menstrual cups, tampons and period underwear.',
        summaryHi: 'पैड, कपड़ा, मेंस्ट्रुअल कप, टैम्पॉन और पीरियड अंडरवियर की ईमानदार तुलना।',
        readMins: 5,
        tags: ['hygiene', 'pads', 'cup', 'cloth'],
        bodyEn: `There's no single "best" product. The right choice depends on your budget, water access, comfort and lifestyle.

| Product | Cost | Change every | Good to know |
|---|---|---|---|
| Disposable pad | ₹1–₹10 each | 4–6 hours | Easy to use. Creates waste. |
| Reusable cloth pad | ₹100–₹300 each, lasts ~1 year | 4–6 hours | Needs soap, water and **sunlight** to dry |
| Menstrual cup | ₹200–₹600, lasts up to 10 years | 8–12 hours | Cheapest over time. Needs clean water to rinse |
| Tampon | ₹10–₹25 each | 4–8 hours | Never more than 8 hours (risk of toxic shock) |
| Period underwear | ₹400–₹900 | Up to 12 hours (light flow) | Washable, good backup |

## Using cloth safely
Cloth has been used for generations and it is safe **when cleaned properly**:
- Use soft cotton cloth.
- Wash in cold water first, then with soap.
- Dry it **fully in direct sunlight**. Sunlight kills germs. Don't hide it damp under other clothes.
- Store it in a clean, dry bag. Replace it every few months.

## Low-cost and free options
- **Jan Aushadhi Suvidha pads:** oxo-biodegradable pads for **₹1 per pad** at Pradhan Mantri Bhartiya Janaushadhi Kendras.
- **Menstrual Hygiene Scheme:** subsidised or free pads for adolescent girls through ASHAs and schools in many states.
- **Vijayaa pad drives:** request free pads for yourself, your family, school or village on the Outreach page.

## Disposal
Wrap used pads in newspaper or a paper bag and put them in a covered dustbin. Many schools and offices have incinerators. Never flush pads. They block drains.`,
        bodyHi: `कोई एक "सबसे अच्छा" प्रोडक्ट नहीं है। सही चुनाव आपके बजट, पानी की उपलब्धता, आराम और जीवनशैली पर निर्भर है।

| प्रोडक्ट | क़ीमत | कितनी देर में बदलें | जानने लायक |
|---|---|---|---|
| डिस्पोज़ेबल पैड | ₹1–₹10 प्रति पैड | 4–6 घंटे | इस्तेमाल में आसान। कचरा बनता है। |
| दोबारा इस्तेमाल होने वाला कपड़ा पैड | ₹100–₹300, ~1 साल चलता है | 4–6 घंटे | साबुन, पानी और सुखाने को **धूप** चाहिए |
| मेंस्ट्रुअल कप | ₹200–₹600, 10 साल तक | 8–12 घंटे | लंबे समय में सबसे सस्ता। धोने को साफ़ पानी चाहिए |
| टैम्पॉन | ₹10–₹25 प्रति | 4–8 घंटे | कभी 8 घंटे से ज़्यादा नहीं (टॉक्सिक शॉक का ख़तरा) |
| पीरियड अंडरवियर | ₹400–₹900 | 12 घंटे तक (हल्का फ़्लो) | धो सकते हैं, अच्छा बैकअप |

## कपड़ा सुरक्षित रूप से इस्तेमाल करें
कपड़ा पीढ़ियों से इस्तेमाल होता आया है और **ठीक से साफ़ करने पर** सुरक्षित है:
- नरम सूती कपड़ा इस्तेमाल करें।
- पहले ठंडे पानी में, फिर साबुन से धोएँ।
- **सीधी धूप में पूरी तरह सुखाएँ**। धूप कीटाणु मारती है। गीला कपड़ा दूसरे कपड़ों के नीचे न छिपाएँ।
- साफ़, सूखी थैली में रखें। हर कुछ महीनों में बदलें।

## सस्ते और मुफ़्त विकल्प
- **जन औषधि सुविधा पैड:** प्रधानमंत्री भारतीय जनऔषधि केंद्रों पर **₹1 प्रति पैड** में ऑक्सो-बायोडिग्रेडेबल पैड।
- **मासिक धर्म स्वच्छता योजना:** कई राज्यों में आशा और स्कूलों के ज़रिए किशोरियों को रियायती या मुफ़्त पैड।
- **विजया पैड ड्राइव:** Outreach पेज पर अपने, परिवार, स्कूल या गाँव के लिए मुफ़्त पैड माँगें।

## निपटान
इस्तेमाल किए पैड अख़बार या काग़ज़ की थैली में लपेटकर ढके कूड़ेदान में डालें। कई स्कूलों और दफ़्तरों में इंसिनरेटर होते हैं। पैड कभी फ़्लश न करें। इससे नालियाँ जाम होती हैं।`,
        quiz: [
          { qEn: 'How should a cloth pad be dried?', qHi: 'कपड़े का पैड कैसे सुखाना चाहिए?', options: [{ en: 'Hidden indoors', hi: 'घर के अंदर छिपाकर' }, { en: 'Fully in direct sunlight', hi: 'सीधी धूप में पूरी तरह' }], answer: 1 },
          { qEn: 'Where can you buy ₹1 pads?', qHi: '₹1 वाले पैड कहाँ मिलते हैं?', options: [{ en: 'Jan Aushadhi Kendra', hi: 'जन औषधि केंद्र' }, { en: 'Only in big malls', hi: 'सिर्फ़ बड़े मॉल में' }], answer: 0 },
        ],
      },
    ],
  },
  {
    slug: 'nutrition-anaemia',
    titleEn: 'Nutrition & Anaemia',
    titleHi: 'पोषण और एनीमिया',
    descEn: 'Eating well through every phase, with affordable Indian foods.',
    descHi: 'हर चरण में अच्छा खाना — सस्ते भारतीय खाद्य पदार्थों के साथ।',
    icon: 'Salad',
    color: '#15803D',
    stages: ALL,
    articles: [
      {
        slug: 'beating-anaemia-with-food',
        titleEn: 'Beating anaemia with everyday food',
        titleHi: 'रोज़ के खाने से एनीमिया को हराएँ',
        summaryEn: 'Over half of Indian women are anaemic. Here\'s how to fight it on any budget.',
        summaryHi: 'आधी से ज़्यादा भारतीय महिलाओं में खून की कमी है। किसी भी बजट में इससे कैसे लड़ें।',
        readMins: 5,
        tags: ['nutrition', 'anaemia', 'iron'],
        bodyEn: `According to NFHS-5, **57% of women and 59% of adolescent girls in India are anaemic**. Monthly blood loss, low iron in the diet, and frequent pregnancies all add up.

## Signs of anaemia
- Constant tiredness and weakness
- Pale skin, nails or inner eyelids
- Breathlessness on climbing stairs
- Dizziness, headaches, hair fall
- Craving ice, mud or chalk (pica)

## Iron-rich foods that don't cost much
- **Greens:** palak, methi, bathua, sarson, drumstick (moringa) leaves, amaranth (chaulai)
- **Pulses:** chana, rajma, masoor, moong, soybean
- **Grains and millets:** ragi, bajra, poha (made with lemon)
- **Others:** jaggery (gur), dates, raisins, til (sesame), pumpkin seeds
- **Non-veg:** eggs, fish, chicken, liver

## The vitamin C trick
Iron from plants is absorbed **2–3 times better** with vitamin C:
- Squeeze lemon on your dal.
- Eat amla, guava or an orange with meals.

## What blocks iron
Tea and coffee reduce iron absorption. Keep them **at least 1 hour away from meals**.

## Free government support
- **Weekly Iron Folic Acid Supplementation (WIFS):** free blue IFA tablets for adolescents through schools and Anganwadis.
- **Anaemia Mukt Bharat:** free testing and IFA tablets at PHCs. Pregnant women get red IFA tablets.

> If you feel tired all the time, ask for a **haemoglobin test**. It's quick, cheap, and free at government health centres.`,
        bodyHi: `NFHS-5 के अनुसार, **भारत में 57% महिलाएँ और 59% किशोरियाँ एनीमिया से पीड़ित हैं**। हर महीने खून की हानि, भोजन में कम आयरन और बार-बार गर्भधारण, सब मिलकर इसकी वजह बनते हैं।

## एनीमिया के संकेत
- लगातार थकान और कमज़ोरी
- त्वचा, नाख़ून या पलकों के अंदर पीलापन
- सीढ़ियाँ चढ़ने पर साँस फूलना
- चक्कर, सिरदर्द, बाल झड़ना
- बर्फ़, मिट्टी या चॉक खाने की इच्छा

## सस्ते, आयरन से भरपूर खाद्य
- **हरी सब्ज़ियाँ:** पालक, मेथी, बथुआ, सरसों, सहजन (मोरिंगा) की पत्तियाँ, चौलाई
- **दालें:** चना, राजमा, मसूर, मूँग, सोयाबीन
- **अनाज और मोटा अनाज:** रागी, बाजरा, पोहा (नींबू के साथ)
- **अन्य:** गुड़, खजूर, किशमिश, तिल, कद्दू के बीज
- **मांसाहार:** अंडा, मछली, चिकन, कलेजी

## विटामिन C का कमाल
पौधों से मिलने वाला आयरन विटामिन C के साथ **2–3 गुना बेहतर** सोखा जाता है:
- दाल पर नींबू निचोड़ें।
- खाने के साथ आँवला, अमरूद या संतरा खाएँ।

## आयरन को क्या रोकता है
चाय और कॉफ़ी आयरन सोखना कम करती हैं। इन्हें **खाने से कम से कम 1 घंटा दूर** रखें।

## मुफ़्त सरकारी सहायता
- **साप्ताहिक आयरन फ़ोलिक एसिड (WIFS):** स्कूलों और आंगनवाड़ी से किशोरों को मुफ़्त नीली IFA गोलियाँ।
- **एनीमिया मुक्त भारत:** PHC पर मुफ़्त जाँच और IFA गोलियाँ। गर्भवती महिलाओं को लाल IFA गोलियाँ मिलती हैं।

> अगर हर समय थकान रहती है, तो **हीमोग्लोबिन टेस्ट** कराएँ। यह जल्दी होता है, सस्ता है, और सरकारी स्वास्थ्य केंद्रों पर मुफ़्त है।`,
        quiz: [
          { qEn: 'Which helps iron absorption?', qHi: 'आयरन सोखने में क्या मदद करता है?', options: [{ en: 'Tea with meals', hi: 'खाने के साथ चाय' }, { en: 'Lemon or amla with meals', hi: 'खाने के साथ नींबू या आँवला' }], answer: 1 },
        ],
      },
    ],
  },
  {
    slug: 'pcos',
    titleEn: 'PCOS',
    titleHi: 'PCOS',
    descEn: 'Understanding polycystic ovary syndrome — signs, diagnosis and living well.',
    descHi: 'पॉलीसिस्टिक ओवरी सिंड्रोम को समझना — संकेत, जाँच और अच्छे से जीना।',
    icon: 'CircleDot',
    color: '#7C3AED',
    stages: ['MENSTRUATING', 'TRYING_TO_CONCEIVE', 'SUPPORTER'],
    articles: [
      {
        slug: 'understanding-pcos',
        titleEn: 'Understanding PCOS',
        titleHi: 'PCOS को समझना',
        summaryEn: 'What PCOS is, how it\'s diagnosed, and why it\'s not your fault.',
        summaryHi: 'PCOS क्या है, इसकी जाँच कैसे होती है, और यह आपकी गलती क्यों नहीं है।',
        readMins: 5,
        tags: ['pcos', 'hormones', 'irregular periods'],
        bodyEn: `**Polycystic Ovary Syndrome (PCOS)** is one of the most common hormonal conditions. It affects roughly **1 in 5 Indian women** of reproductive age. Many don't know they have it.

## What happens in PCOS
The ovaries make more **androgens** (male-type hormones) than usual, and ovulation becomes irregular. Many people with PCOS also have **insulin resistance**: the body needs more insulin to keep blood sugar normal.

## Common signs
- Irregular, infrequent or missed periods
- Acne, oily skin
- Extra hair on the face, chest or belly (hirsutism)
- Thinning scalp hair
- Weight gain, especially around the waist
- Dark, velvety skin on the neck or armpits (acanthosis nigricans)
- Difficulty getting pregnant

## How it's diagnosed
A doctor looks for **2 of these 3** (the Rotterdam criteria):
1. Irregular or absent ovulation
2. Signs of high androgens (symptoms or a blood test)
3. Polycystic-looking ovaries on ultrasound

Tests often include hormones, thyroid, prolactin, blood sugar and a pelvic ultrasound.

## Why it matters long-term
Untreated PCOS raises the risk of **type 2 diabetes, high cholesterol, sleep apnoea and endometrial problems**. The good news: lifestyle changes and treatment greatly reduce these risks.

## It's not your fault
PCOS has strong genetic roots. It is **not** caused by anything you did. With the right care, people with PCOS live full lives and many conceive naturally or with simple treatment.`,
        bodyHi: `**पॉलीसिस्टिक ओवरी सिंड्रोम (PCOS)** सबसे आम हार्मोनल स्थितियों में से एक है। यह प्रजनन आयु की लगभग **हर 5 में से 1 भारतीय महिला** को प्रभावित करता है। कई को पता ही नहीं होता।

## PCOS में क्या होता है
अंडाशय सामान्य से ज़्यादा **एंड्रोजन** (पुरुष-प्रकार के हार्मोन) बनाते हैं, और ओव्यूलेशन अनियमित हो जाता है। PCOS वाली कई महिलाओं में **इंसुलिन रेज़िस्टेंस** भी होता है: शरीर को ब्लड शुगर सामान्य रखने के लिए ज़्यादा इंसुलिन चाहिए।

## आम संकेत
- अनियमित, कम या छूटे हुए पीरियड
- मुँहासे, तैलीय त्वचा
- चेहरे, छाती या पेट पर ज़्यादा बाल (हिर्सुटिज़्म)
- सिर के बाल पतले होना
- वज़न बढ़ना, ख़ासकर कमर के आसपास
- गर्दन या बगल में काली, मख़मली त्वचा
- गर्भधारण में कठिनाई

## जाँच कैसे होती है
डॉक्टर **इन 3 में से 2** देखते हैं (रॉटरडैम मानदंड):
1. अनियमित या अनुपस्थित ओव्यूलेशन
2. ज़्यादा एंड्रोजन के संकेत (लक्षण या ब्लड टेस्ट)
3. अल्ट्रासाउंड में पॉलीसिस्टिक दिखने वाले अंडाशय

जाँच में अक्सर हार्मोन, थायरॉइड, प्रोलैक्टिन, ब्लड शुगर और पेल्विक अल्ट्रासाउंड शामिल होते हैं।

## लंबे समय में यह क्यों ज़रूरी है
बिना इलाज PCOS से **टाइप 2 डायबिटीज़, ज़्यादा कोलेस्ट्रॉल, स्लीप एपनिया और गर्भाशय की परत की समस्याओं** का ख़तरा बढ़ता है। अच्छी ख़बर: जीवनशैली बदलाव और इलाज इन जोखिमों को काफ़ी कम करते हैं।

## यह आपकी गलती नहीं है
PCOS की जड़ें आनुवंशिक हैं। यह आपके किसी काम की वजह से **नहीं** होता। सही देखभाल से PCOS वाली महिलाएँ पूरा जीवन जीती हैं, और कई स्वाभाविक रूप से या आसान इलाज से गर्भधारण करती हैं।`,
        quiz: [
          { qEn: 'Roughly how many Indian women have PCOS?', qHi: 'लगभग कितनी भारतीय महिलाओं को PCOS है?', options: [{ en: '1 in 100', hi: '100 में 1' }, { en: '1 in 5', hi: '5 में 1' }, { en: 'Almost none', hi: 'लगभग कोई नहीं' }], answer: 1 },
        ],
      },
      {
        slug: 'living-well-with-pcos',
        titleEn: 'Living well with PCOS: food, movement, care',
        titleHi: 'PCOS के साथ अच्छे से जीना: भोजन, व्यायाम, देखभाल',
        summaryEn: 'Practical, Indian-kitchen friendly steps that genuinely help.',
        summaryHi: 'भारतीय रसोई के अनुकूल व्यावहारिक कदम जो सच में मदद करते हैं।',
        readMins: 5,
        tags: ['pcos', 'diet', 'exercise'],
        bodyEn: `There is no "cure" for PCOS, but symptoms can be managed very well. **Lifestyle is the first-line treatment** recommended by doctors worldwide.

## Food: steady blood sugar
- **Swap refined for whole:** maida, white rice and sugar spike insulin. Choose millets (ragi, jowar, bajra), brown rice, whole wheat and oats.
- **Protein at every meal:** dal, chana, paneer, curd, eggs, sprouts. Protein keeps you full and steadies sugar.
- **Half your plate vegetables.**
- **Smart snacks:** roasted chana, makhana, a handful of nuts, fruit with peanut butter.
- Limit sugary drinks, packaged juices and fried snacks.
- No need to give up foods you love. Focus on **balance and portions**.

## Movement: 150 minutes a week
- **Strength training** (squats, lunges, resistance bands) 2–3 times a week improves insulin sensitivity.
- **Brisk walking, cycling, dancing or yoga** for 30 minutes on most days.
- Even a **5–10% weight loss**, if you're overweight, can restore ovulation and regular periods.

## Sleep and stress
Poor sleep and high stress raise cortisol, which worsens insulin resistance. Aim for 7–8 hours of sleep. Try the breathing exercises in Vijayaa's Wellness section.

## Medical care
A gynaecologist or endocrinologist may suggest:
- hormonal pills to regulate cycles and improve skin
- insulin-sensitising medicine
- treatment for unwanted hair
- fertility support when you want to conceive

**Don't stop or start medicines without your doctor.**

> Track your cycles and symptoms in Vijayaa, then share a Health Report with your doctor to plan treatment together.`,
        bodyHi: `PCOS का कोई "पक्का इलाज" नहीं है, लेकिन लक्षणों को बहुत अच्छी तरह संभाला जा सकता है। दुनिया भर के डॉक्टर **जीवनशैली को पहला इलाज** मानते हैं।

## भोजन: स्थिर ब्लड शुगर
- **मैदा छोड़ें, साबुत चुनें:** मैदा, सफ़ेद चावल और चीनी इंसुलिन बढ़ाते हैं। मोटा अनाज (रागी, ज्वार, बाजरा), ब्राउन राइस, गेहूँ और ओट्स चुनें।
- **हर भोजन में प्रोटीन:** दाल, चना, पनीर, दही, अंडा, अंकुरित अनाज। प्रोटीन पेट भरा रखता है और शुगर स्थिर करता है।
- **आधी थाली सब्ज़ियाँ।**
- **समझदार स्नैक्स:** भुना चना, मखाना, मुट्ठी भर मेवे, फल के साथ मूँगफली का मक्खन।
- मीठे पेय, पैकेट वाले जूस और तले स्नैक्स कम करें।
- पसंदीदा खाना छोड़ने की ज़रूरत नहीं। **संतुलन और मात्रा** पर ध्यान दें।

## व्यायाम: हफ़्ते में 150 मिनट
- हफ़्ते में 2–3 बार **स्ट्रेंथ ट्रेनिंग** (स्क्वैट, लंज, रेज़िस्टेंस बैंड) इंसुलिन संवेदनशीलता सुधारती है।
- ज़्यादातर दिनों 30 मिनट **तेज़ चलना, साइकिल, नाचना या योग**।
- ज़्यादा वज़न हो तो सिर्फ़ **5–10% वज़न कम** करने से भी ओव्यूलेशन और नियमित पीरियड लौट सकते हैं।

## नींद और तनाव
कम नींद और ज़्यादा तनाव कॉर्टिसोल बढ़ाते हैं, जिससे इंसुलिन रेज़िस्टेंस बिगड़ता है। 7–8 घंटे सोने की कोशिश करें। विजया के Wellness सेक्शन में साँस के व्यायाम आज़माएँ।

## चिकित्सा देखभाल
स्त्री रोग विशेषज्ञ या एंडोक्राइनोलॉजिस्ट ये सुझा सकते हैं:
- चक्र नियमित करने और त्वचा सुधारने के लिए हार्मोनल गोलियाँ
- इंसुलिन-संवेदनशीलता बढ़ाने वाली दवा
- अनचाहे बालों का इलाज
- गर्भधारण की इच्छा हो तो प्रजनन सहायता

**डॉक्टर के बिना दवा शुरू या बंद न करें।**

> विजया में अपना चक्र और लक्षण ट्रैक करें, फिर डॉक्टर के साथ हेल्थ रिपोर्ट साझा करें ताकि साथ मिलकर इलाज की योजना बने।`,
      },
    ],
  },
  {
    slug: 'endometriosis',
    titleEn: 'Endometriosis & Painful Periods',
    titleHi: 'एंडोमेट्रियोसिस और दर्दनाक पीरियड',
    descEn: 'Severe pain is not normal. Learn the signs and how to get heard.',
    descHi: 'तेज़ दर्द सामान्य नहीं है। संकेत जानें और अपनी बात कैसे सुनवाएँ।',
    icon: 'Activity',
    color: '#B91C1C',
    stages: ['MENSTRUATING', 'TRYING_TO_CONCEIVE', 'SUPPORTER'],
    articles: [
      {
        slug: 'when-period-pain-is-not-normal',
        titleEn: 'When period pain is not normal',
        titleHi: 'जब पीरियड का दर्द सामान्य न हो',
        summaryEn: 'Endometriosis, adenomyosis and fibroids: signs, diagnosis and treatment.',
        summaryHi: 'एंडोमेट्रियोसिस, एडिनोमायोसिस और फ़ाइब्रॉइड: संकेत, जाँच और इलाज।',
        readMins: 5,
        tags: ['endometriosis', 'pain', 'fibroids'],
        bodyEn: `Mild cramps that ease with a hot-water bottle or a common painkiller are normal. **Pain that stops you from living your life is not.** Yet many women are told to "adjust".

## Endometriosis
Tissue similar to the uterine lining grows **outside the uterus**, on the ovaries, tubes, bowel or bladder. It bleeds every month but can't leave the body. This causes inflammation, scarring and pain. It affects about **1 in 10** women of reproductive age. On average it takes **7–10 years** to be diagnosed.

**Signs:**
- Period pain that gets worse over the years or isn't helped by painkillers
- Pain during or after sex
- Pain while passing stool or urine, especially during periods
- Heavy or irregular bleeding, constant tiredness
- Difficulty getting pregnant

## Other causes of painful periods
- **Adenomyosis:** lining tissue grows into the muscle wall of the uterus. It causes heavy, painful periods, usually after age 30.
- **Fibroids:** non-cancerous growths in the uterus. They cause heavy bleeding, pressure and frequent urination.
- **Pelvic inflammatory disease (PID):** an infection that causes pelvic pain, fever and abnormal discharge. It needs prompt antibiotics.

## How to get diagnosed
1. **Track your pain** (0–10), bleeding and other symptoms every day in Vijayaa.
2. See a gynaecologist and share your Health Report.
3. Tests may include a pelvic exam, ultrasound or MRI. Endometriosis is confirmed by laparoscopy.

## Treatment options
Pain relief, hormonal treatment (pills, IUS, injections), and surgery to remove lesions or fibroids. **Heat, gentle yoga, regular exercise and an anti-inflammatory diet** help alongside medical care.

> You deserve to be believed. If one doctor dismisses you, it's okay to get a second opinion.`,
        bodyHi: `हल्की ऐंठन जो गर्म पानी की बोतल या आम दर्द की दवा से ठीक हो जाए, सामान्य है। **जो दर्द आपकी ज़िंदगी रोक दे, वह सामान्य नहीं है।** फिर भी कई महिलाओं से "एडजस्ट" करने को कहा जाता है।

## एंडोमेट्रियोसिस
गर्भाशय की परत जैसा ऊतक **गर्भाशय के बाहर**, अंडाशय, नलियों, आँत या मूत्राशय पर बढ़ता है। यह हर महीने ब्लीड करता है पर शरीर से निकल नहीं पाता। इससे सूजन, घाव के निशान और दर्द होता है। यह प्रजनन आयु की लगभग **10 में से 1** महिला को प्रभावित करता है। औसतन इसकी पहचान में **7–10 साल** लगते हैं।

**संकेत:**
- पीरियड का दर्द जो सालों में बढ़ता जाए या दवा से ठीक न हो
- संबंध के दौरान या बाद में दर्द
- शौच या पेशाब के समय दर्द, ख़ासकर पीरियड में
- भारी या अनियमित ब्लीडिंग, लगातार थकान
- गर्भधारण में कठिनाई

## दर्दनाक पीरियड के अन्य कारण
- **एडिनोमायोसिस:** परत का ऊतक गर्भाशय की मांसपेशी में बढ़ता है। इससे भारी, दर्दनाक पीरियड होते हैं, आमतौर पर 30 के बाद।
- **फ़ाइब्रॉइड:** गर्भाशय में बिना कैंसर वाली गाँठें। इनसे भारी ब्लीडिंग, दबाव और बार-बार पेशाब होता है।
- **पेल्विक इन्फ़्लेमेटरी डिज़ीज़ (PID):** संक्रमण जिससे पेट के निचले हिस्से में दर्द, बुख़ार और असामान्य डिस्चार्ज होता है। इसमें तुरंत एंटीबायोटिक चाहिए।

## जाँच कैसे कराएँ
1. विजया में रोज़ **दर्द (0–10)**, ब्लीडिंग और अन्य लक्षण दर्ज करें।
2. स्त्री रोग विशेषज्ञ से मिलें और अपनी हेल्थ रिपोर्ट दिखाएँ।
3. जाँच में पेल्विक परीक्षण, अल्ट्रासाउंड या MRI हो सकते हैं। एंडोमेट्रियोसिस की पुष्टि लैप्रोस्कोपी से होती है।

## इलाज के विकल्प
दर्द से राहत, हार्मोनल इलाज (गोलियाँ, IUS, इंजेक्शन), और घाव या फ़ाइब्रॉइड हटाने के लिए सर्जरी। चिकित्सा देखभाल के साथ **सिकाई, हल्का योग, नियमित व्यायाम और सूजन-रोधी आहार** मदद करते हैं।

> आप पर भरोसा किया जाना चाहिए। अगर एक डॉक्टर आपकी बात टाल दे, तो दूसरी राय लेना ठीक है।`,
      },
    ],
  },
  {
    slug: 'fertility',
    titleEn: 'Fertility & Pregnancy',
    titleHi: 'प्रजनन और गर्भावस्था',
    descEn: 'Your fertile window, preparing for pregnancy, and when to seek help.',
    descHi: 'आपकी फ़र्टाइल विंडो, गर्भावस्था की तैयारी, और कब मदद लें।',
    icon: 'Baby',
    color: '#C2410C',
    stages: ['MENSTRUATING', 'TRYING_TO_CONCEIVE', 'PREGNANT_POSTPARTUM', 'SUPPORTER'],
    articles: [
      {
        slug: 'understanding-your-fertile-window',
        titleEn: 'Understanding your fertile window',
        titleHi: 'अपनी फ़र्टाइल विंडो को समझना',
        summaryEn: 'When pregnancy is most likely, and healthy steps before you try.',
        summaryHi: 'गर्भ कब सबसे ज़्यादा संभव है, और कोशिश से पहले स्वस्थ कदम।',
        readMins: 5,
        tags: ['fertility', 'ovulation', 'pregnancy'],
        bodyEn: `## The fertile window
An egg survives about **12–24 hours** after ovulation. Sperm can survive up to **5 days**. So the fertile window is the **5 days before ovulation plus ovulation day**.

Ovulation usually happens about **14 days before the next period**. That's day 14 only in a 28-day cycle. In a 32-day cycle, it's around day 18.

**Signs of ovulation:**
- Clear, slippery, stretchy "egg-white" discharge
- Mild one-sided lower belly pain
- A slight rise in body temperature after ovulation

Vijayaa estimates your fertile window from your logged cycles. The more cycles you log, the better the estimate.

## Preparing for a healthy pregnancy
- **Folic acid 400 mcg daily** for at least 1 month before trying. It prevents birth defects and is free at PHCs.
- Get checked for haemoglobin, thyroid, blood sugar and blood pressure.
- Stop smoking, tobacco and alcohol. Both partners should.
- Reach a healthy weight if possible.

## When to see a doctor
- After **12 months** of regular unprotected sex without pregnancy, or **6 months if you're 35 or older**.
- Sooner if periods are very irregular or absent, or you have PCOS, endometriosis or a history of pelvic infection.

**Fertility is a couple's issue.** Male factors contribute in about half of cases, so both partners should be tested. A semen analysis is simple and inexpensive.

## Pregnancy support
Register early at your nearest health centre. Under **Janani Suraksha Yojana (JSY)** and **PMMVY**, eligible mothers receive cash support and free checkups. Institutional delivery is free under JSSK.`,
        bodyHi: `## फ़र्टाइल विंडो
ओव्यूलेशन के बाद अंडा लगभग **12–24 घंटे** जीवित रहता है। शुक्राणु **5 दिन** तक जीवित रह सकते हैं। इसलिए फ़र्टाइल विंडो है **ओव्यूलेशन से पहले के 5 दिन और ओव्यूलेशन का दिन**।

ओव्यूलेशन आमतौर पर **अगले पीरियड से लगभग 14 दिन पहले** होता है। यह सिर्फ़ 28 दिन के चक्र में 14वाँ दिन होता है। 32 दिन के चक्र में यह लगभग 18वें दिन होता है।

**ओव्यूलेशन के संकेत:**
- साफ़, चिकना, खिंचने वाला डिस्चार्ज
- पेट के निचले हिस्से में एक तरफ़ हल्का दर्द
- ओव्यूलेशन के बाद शरीर के तापमान में हल्की बढ़त

विजया आपके दर्ज चक्रों से फ़र्टाइल विंडो का अनुमान लगाता है। जितने ज़्यादा चक्र दर्ज करेंगी, अनुमान उतना बेहतर होगा।

## स्वस्थ गर्भावस्था की तैयारी
- कोशिश से कम से कम 1 महीना पहले **रोज़ 400 mcg फ़ोलिक एसिड**। यह जन्म दोष रोकता है और PHC पर मुफ़्त है।
- हीमोग्लोबिन, थायरॉइड, ब्लड शुगर और BP की जाँच कराएँ।
- धूम्रपान, तंबाकू और शराब छोड़ें। दोनों साथी छोड़ें।
- संभव हो तो स्वस्थ वज़न तक पहुँचें।

## डॉक्टर से कब मिलें
- नियमित असुरक्षित संबंध के **12 महीने** बाद भी गर्भ न ठहरे, या **35 या ज़्यादा उम्र में 6 महीने** बाद।
- पीरियड बहुत अनियमित या बंद हों, या PCOS, एंडोमेट्रियोसिस या पेल्विक संक्रमण का इतिहास हो तो पहले ही।

**प्रजनन दंपति का विषय है।** लगभग आधे मामलों में पुरुष कारण होते हैं, इसलिए दोनों की जाँच होनी चाहिए। वीर्य जाँच आसान और सस्ती है।

## गर्भावस्था सहायता
नज़दीकी स्वास्थ्य केंद्र पर जल्दी पंजीकरण कराएँ। **जननी सुरक्षा योजना (JSY)** और **PMMVY** के तहत पात्र माताओं को नकद सहायता और मुफ़्त जाँच मिलती है। JSSK के तहत संस्थागत प्रसव मुफ़्त है।`,
      },
    ],
  },
  {
    slug: 'sexual-health',
    titleEn: 'Sexual Health & Infections',
    titleHi: 'यौन स्वास्थ्य और संक्रमण',
    descEn: 'Discharge, UTIs, STIs, HPV and contraception — facts without judgement.',
    descHi: 'डिस्चार्ज, UTI, STI, HPV और गर्भनिरोध — बिना किसी निर्णय के तथ्य।',
    icon: 'HeartPulse',
    color: '#0369A1',
    stages: ['MENSTRUATING', 'TRYING_TO_CONCEIVE', 'PREGNANT_POSTPARTUM', 'PERIMENOPAUSE', 'MENOPAUSE', 'SUPPORTER'],
    articles: [
      {
        slug: 'discharge-infections-and-when-to-worry',
        titleEn: 'Discharge, infections and when to worry',
        titleHi: 'डिस्चार्ज, संक्रमण और कब चिंता करें',
        summaryEn: 'Normal vs. not normal, common infections, and free confidential testing.',
        summaryHi: 'सामान्य बनाम असामान्य, आम संक्रमण, और मुफ़्त गोपनीय जाँच।',
        readMins: 5,
        tags: ['sti', 'discharge', 'uti', 'hpv'],
        bodyEn: `## Normal discharge
Healthy discharge keeps the vagina clean and protected:
- clear to milky white
- mild smell
- changes through the cycle: sticky after a period, stretchy around ovulation

**White discharge (safed pani) on its own is not a disease.** It's a common worry.

## Signs of infection

| What you notice | Possible cause |
|---|---|
| Thick, curd-like discharge with itching | Yeast (fungal) infection |
| Grey or white discharge with a fishy smell | Bacterial vaginosis |
| Yellow-green, frothy discharge, soreness | Trichomoniasis (an STI) |
| Burning urine, urgency, lower belly pain | Urinary tract infection (UTI) |
| Sores, blisters, warts | Herpes, syphilis, or HPV warts |
| Pelvic pain with fever | Pelvic inflammatory disease (urgent) |

## Prevention
- Wash the outer area with plain water. **Don't douche or use scented washes inside.**
- Wear cotton underwear. Change out of damp clothes.
- Drink plenty of water. Pee after sex.
- **Condoms** protect against most STIs and pregnancy.

## HPV and cervical cancer
Cervical cancer is the **second most common cancer in Indian women**, and it is almost entirely preventable:
- The **HPV vaccine** works best at **ages 9–14**. It is being rolled out in schools.
- Women aged 30–65 should get a **cervical screening** (VIA, Pap or HPV test) every 3–5 years. It's free at many government hospitals.

## Free, confidential help
**Suraksha Clinics** (STI/RTI clinics) at district hospitals and medical colleges offer free testing and treatment. **Never self-medicate.** Different infections need different medicines, and partners may need treatment too.

## Contraception options
Condoms, oral pills (including the free weekly pill *Chhaya*), copper-T (IUCD), injectables (*Antara*) and emergency contraception. All are available free or cheap at government facilities. Ask your ASHA or a doctor which suits you.`,
        bodyHi: `## सामान्य डिस्चार्ज
स्वस्थ डिस्चार्ज योनि को साफ़ और सुरक्षित रखता है:
- साफ़ से दूधिया सफ़ेद
- हल्की गंध
- चक्र के साथ बदलता है: पीरियड के बाद चिपचिपा, ओव्यूलेशन के आसपास खिंचने वाला

**सिर्फ़ सफ़ेद पानी आना बीमारी नहीं है।** यह एक आम चिंता है।

## संक्रमण के संकेत

| आप क्या देखती हैं | संभावित कारण |
|---|---|
| खुजली के साथ गाढ़ा, दही जैसा डिस्चार्ज | फ़ंगल इन्फ़ेक्शन |
| मछली जैसी गंध के साथ भूरा-सफ़ेद डिस्चार्ज | बैक्टीरियल वेजिनोसिस |
| पीला-हरा, झागदार डिस्चार्ज, जलन | ट्राइकोमोनिएसिस (STI) |
| पेशाब में जलन, बार-बार पेशाब, पेट के निचले हिस्से में दर्द | मूत्र मार्ग संक्रमण (UTI) |
| घाव, छाले, मस्से | हर्पीज़, सिफ़िलिस या HPV मस्से |
| बुख़ार के साथ पेट के निचले हिस्से में दर्द | पेल्विक इन्फ़्लेमेटरी डिज़ीज़ (तुरंत इलाज) |

## बचाव
- बाहरी हिस्से को सादे पानी से धोएँ। **अंदर डूशिंग या ख़ुशबूदार वॉश न करें।**
- सूती अंडरवियर पहनें। गीले कपड़े बदलें।
- ख़ूब पानी पिएँ। संबंध के बाद पेशाब करें।
- **कंडोम** ज़्यादातर STI और गर्भ से बचाता है।

## HPV और सर्वाइकल कैंसर
सर्वाइकल कैंसर **भारतीय महिलाओं में दूसरा सबसे आम कैंसर** है, और इसे लगभग पूरी तरह रोका जा सकता है:
- **HPV वैक्सीन** **9–14 साल** की उम्र में सबसे अच्छा काम करती है। यह स्कूलों में दी जा रही है।
- 30–65 साल की महिलाओं को हर 3–5 साल में **सर्वाइकल स्क्रीनिंग** (VIA, पैप या HPV टेस्ट) करानी चाहिए। कई सरकारी अस्पतालों में यह मुफ़्त है।

## मुफ़्त, गोपनीय मदद
ज़िला अस्पतालों और मेडिकल कॉलेजों के **सुरक्षा क्लिनिक** (STI/RTI क्लिनिक) मुफ़्त जाँच और इलाज देते हैं। **ख़ुद से दवा कभी न लें।** अलग संक्रमणों में अलग दवाएँ लगती हैं, और साथी का इलाज भी ज़रूरी हो सकता है।

## गर्भनिरोध के विकल्प
कंडोम, गोलियाँ (मुफ़्त साप्ताहिक गोली *छाया* सहित), कॉपर-टी (IUCD), इंजेक्शन (*अंतरा*) और आपातकालीन गर्भनिरोध। सरकारी केंद्रों पर सब मुफ़्त या सस्ते में मिलते हैं। अपनी आशा या डॉक्टर से पूछें कि आपके लिए क्या सही है।`,
      },
    ],
  },
  {
    slug: 'menopause',
    titleEn: 'Perimenopause & Menopause',
    titleHi: 'पेरीमेनोपॉज़ और मेनोपॉज़',
    descEn: 'The transition, the symptoms, and thriving in the years after.',
    descHi: 'यह बदलाव, इसके लक्षण, और उसके बाद के सालों में अच्छे से जीना।',
    icon: 'Sun',
    color: '#B45309',
    stages: ['PERIMENOPAUSE', 'MENOPAUSE', 'SUPPORTER'],
    articles: [
      {
        slug: 'what-is-perimenopause',
        titleEn: 'What is perimenopause?',
        titleHi: 'पेरीमेनोपॉज़ क्या है?',
        summaryEn: 'The years before your last period, and why you might feel "not yourself".',
        summaryHi: 'आख़िरी पीरियड से पहले के साल, और आप "ख़ुद जैसी" क्यों महसूस नहीं करतीं।',
        readMins: 5,
        tags: ['menopause', 'perimenopause', 'hot flashes'],
        bodyEn: `**Menopause** is one day: the point when you've gone **12 months without a period**. In India the average age is about **46–48**, a little earlier than in Western countries.

**Perimenopause** is the transition before it. It usually starts in your **early-to-mid 40s** and lasts 4–8 years. Hormone levels swing up and down unpredictably.

## Common symptoms
- **Period changes:** shorter or longer cycles, skipped months, heavier or lighter flow
- **Hot flashes and night sweats:** sudden heat, flushing and sweating
- **Sleep problems:** waking at night, trouble falling asleep
- **Mood changes:** irritability, anxiety, low mood, tearfulness
- **Brain fog:** forgetfulness, trouble concentrating
- **Body changes:** joint aches, weight around the middle, dry skin, hair thinning
- **Intimate health:** vaginal dryness, lower libido, needing to urinate more often

## 1 in 5 women don't recognise these symptoms
Many women think they're "just stressed", or they're dismissed at home and even by doctors. Knowing these are **hormonal changes** helps you seek the right care.

## Still need contraception?
Yes. You can still get pregnant in perimenopause. Use contraception until you've had **12 months without a period** (2 years if you're under 50).

## When to see a doctor
- Bleeding that is very heavy, lasts more than 7 days, or comes more often than every 21 days
- Bleeding after sex
- **Any bleeding after menopause**
- Symptoms that affect your work, sleep or relationships`,
        bodyHi: `**मेनोपॉज़** एक दिन है: वह बिंदु जब **12 महीने तक पीरियड न आया हो**। भारत में औसत उम्र लगभग **46–48** है, पश्चिमी देशों से थोड़ा पहले।

**पेरीमेनोपॉज़** उससे पहले का बदलाव है। यह आमतौर पर **40 की शुरुआत से मध्य** में शुरू होता है और 4–8 साल चलता है। हार्मोन बिना किसी तय क्रम के ऊपर-नीचे होते हैं।

## आम लक्षण
- **पीरियड में बदलाव:** छोटे या लंबे चक्र, महीने छूटना, भारी या हल्का फ़्लो
- **हॉट फ़्लैश और रात को पसीना:** अचानक गर्मी, चेहरा लाल होना और पसीना
- **नींद की समस्या:** रात को जागना, नींद आने में दिक़्क़त
- **मूड बदलना:** चिड़चिड़ापन, घबराहट, उदासी, रोना आना
- **भूलने की समस्या:** भूलना, ध्यान लगाने में कठिनाई
- **शारीरिक बदलाव:** जोड़ों में दर्द, कमर के आसपास वज़न, सूखी त्वचा, बाल पतले होना
- **अंतरंग स्वास्थ्य:** योनि में सूखापन, इच्छा कम होना, बार-बार पेशाब

## 5 में से 1 महिला इन लक्षणों को नहीं पहचानती
कई महिलाएँ सोचती हैं कि वे "बस तनाव में" हैं, या घर पर और डॉक्टर भी उनकी बात टाल देते हैं। यह जानना कि ये **हार्मोनल बदलाव** हैं, सही देखभाल पाने में मदद करता है।

## क्या अब भी गर्भनिरोध चाहिए?
हाँ। पेरीमेनोपॉज़ में भी गर्भ ठहर सकता है। **12 महीने बिना पीरियड** होने तक गर्भनिरोध इस्तेमाल करें (50 से कम उम्र हो तो 2 साल)।

## डॉक्टर से कब मिलें
- बहुत भारी ब्लीडिंग, 7 दिन से ज़्यादा, या 21 दिन से पहले बार-बार ब्लीडिंग
- संबंध के बाद ब्लीडिंग
- **मेनोपॉज़ के बाद कोई भी ब्लीडिंग**
- लक्षण जो काम, नींद या रिश्तों पर असर डालें`,
        quiz: [
          { qEn: 'Menopause is confirmed after how long without a period?', qHi: 'कितने समय तक पीरियड न आने पर मेनोपॉज़ की पुष्टि होती है?', options: [{ en: '3 months', hi: '3 महीने' }, { en: '12 months', hi: '12 महीने' }, { en: '5 years', hi: '5 साल' }], answer: 1 },
        ],
      },
      {
        slug: 'thriving-after-menopause',
        titleEn: 'Thriving through and after menopause',
        titleHi: 'मेनोपॉज़ के दौरान और बाद में अच्छे से जीना',
        summaryEn: 'Relief for symptoms, protecting bones and heart, and the truth about HRT.',
        summaryHi: 'लक्षणों में राहत, हड्डियों और दिल की सुरक्षा, और HRT की सच्चाई।',
        readMins: 6,
        tags: ['menopause', 'hrt', 'bones', 'heart'],
        bodyEn: `## Relief that works
**Hot flashes:**
- Dress in cotton layers and keep a fan nearby.
- Avoid hot drinks on an empty stomach, spicy evening meals and alcohol.
- Try paced breathing: 6 slow breaths a minute for 15 minutes a day. It can reduce flashes.

**Sleep:**
- Keep a cool bedroom and a fixed bedtime.
- Cut caffeine after 2 pm.

**Vaginal dryness:** water-based lubricants and vaginal moisturisers are safe and effective. Low-dose vaginal estrogen is an option if a doctor recommends it.

**Mood:** exercise, social connection and counselling help. Persistent low mood deserves treatment.

## Protect your bones
Estrogen protects bones. After menopause, bone loss speeds up. This is why fractures are common in older Indian women.
- **Calcium:** about 1,000–1,200 mg a day from milk, curd, paneer, ragi, til, and leafy greens
- **Vitamin D:** 15–20 minutes of morning sun. Many Indians are deficient, so ask about testing.
- **Weight-bearing exercise:** walking, stair climbing, yoga, light weights
- A bone density (DEXA) scan may be advised after 50–60.

## Protect your heart
Heart disease risk rises after menopause. Check blood pressure, sugar and cholesterol **every year**. Stay active and limit salt and fried food.

## The truth about HRT
**Hormone replacement therapy** is the most effective treatment for hot flashes and night sweats, and it protects bones.
- For most healthy women **under 60, or within 10 years of menopause**, benefits outweigh risks.
- It may not suit those with a history of breast cancer, blood clots, stroke or liver disease.
- Patches and gels carry a lower clot risk than tablets.

Decide with a gynaecologist, based on your personal and family history.

## A new chapter
Many women describe life after menopause as freeing: no periods, no contraception worries, and more confidence. *Vijayaa* means victory, and this chapter can be one.`,
        bodyHi: `## राहत जो काम करती है
**हॉट फ़्लैश:**
- सूती कपड़ों की परतें पहनें और पंखा पास रखें।
- ख़ाली पेट गर्म पेय, शाम को मसालेदार खाना और शराब से बचें।
- धीमी साँस आज़माएँ: रोज़ 15 मिनट, एक मिनट में 6 धीमी साँसें। इससे फ़्लैश कम हो सकते हैं।

**नींद:**
- कमरा ठंडा रखें और सोने का समय तय रखें।
- दोपहर 2 बजे के बाद कैफ़ीन बंद करें।

**योनि में सूखापन:** पानी-आधारित लुब्रिकेंट और वेजाइनल मॉइस्चराइज़र सुरक्षित और असरदार हैं। डॉक्टर सलाह दें तो कम खुराक वाला वेजाइनल एस्ट्रोजन भी एक विकल्प है।

**मूड:** व्यायाम, लोगों से जुड़ाव और काउंसलिंग मदद करते हैं। लगातार उदासी का इलाज होना चाहिए।

## हड्डियों की सुरक्षा
एस्ट्रोजन हड्डियों की रक्षा करता है। मेनोपॉज़ के बाद हड्डियाँ तेज़ी से कमज़ोर होती हैं। इसीलिए बुज़ुर्ग भारतीय महिलाओं में फ़्रैक्चर आम हैं।
- **कैल्शियम:** रोज़ लगभग 1,000–1,200 mg, दूध, दही, पनीर, रागी, तिल और हरी सब्ज़ियों से
- **विटामिन D:** सुबह 15–20 मिनट धूप। कई भारतीयों में इसकी कमी होती है, इसलिए जाँच के बारे में पूछें।
- **वज़न उठाने वाले व्यायाम:** चलना, सीढ़ियाँ चढ़ना, योग, हल्के वज़न
- 50–60 के बाद हड्डियों की घनत्व जाँच (DEXA) की सलाह दी जा सकती है।

## दिल की सुरक्षा
मेनोपॉज़ के बाद दिल की बीमारी का ख़तरा बढ़ता है। **हर साल** BP, शुगर और कोलेस्ट्रॉल जाँचें। सक्रिय रहें, नमक और तला खाना कम करें।

## HRT की सच्चाई
**हार्मोन रिप्लेसमेंट थेरेपी** हॉट फ़्लैश और रात के पसीने का सबसे असरदार इलाज है, और यह हड्डियों की भी रक्षा करती है।
- **60 से कम या मेनोपॉज़ के 10 साल के अंदर** की ज़्यादातर स्वस्थ महिलाओं के लिए फ़ायदे जोखिम से ज़्यादा हैं।
- स्तन कैंसर, खून के थक्के, स्ट्रोक या लिवर रोग के इतिहास में यह सही नहीं हो सकती।
- पैच और जेल में गोलियों से कम थक्के का ख़तरा होता है।

अपने और परिवार के इतिहास के आधार पर स्त्री रोग विशेषज्ञ के साथ फ़ैसला करें।

## एक नया अध्याय
कई महिलाएँ मेनोपॉज़ के बाद के जीवन को आज़ाद बताती हैं: न पीरियड, न गर्भनिरोध की चिंता, और ज़्यादा आत्मविश्वास। *विजया* का अर्थ है जीत, और यह अध्याय भी जीत का हो सकता है।`,
      },
    ],
  },
  {
    slug: 'mental-health',
    titleEn: 'Mind & Hormones',
    titleHi: 'मन और हार्मोन',
    descEn: 'How hormones affect mood at every stage, and caring for your mind.',
    descHi: 'हर चरण में हार्मोन मूड को कैसे प्रभावित करते हैं, और मन की देखभाल।',
    icon: 'Brain',
    color: '#4338CA',
    stages: ALL,
    articles: [
      {
        slug: 'hormones-and-mood',
        titleEn: 'Hormones and mood across your life',
        titleHi: 'जीवन भर हार्मोन और मूड',
        summaryEn: 'From PMS to postpartum to perimenopause — what\'s normal and when to seek help.',
        summaryHi: 'PMS से प्रसव के बाद और पेरीमेनोपॉज़ तक — क्या सामान्य है और कब मदद लें।',
        readMins: 5,
        tags: ['mental health', 'mood', 'postpartum', 'anxiety'],
        bodyEn: `Hormones like estrogen and progesterone don't just affect the uterus. They influence **serotonin, dopamine and GABA**, the brain chemicals behind mood, sleep and calm. That's why mood often shifts at hormonal turning points.

## Key moments
- **Puberty:** big emotions, self-consciousness, irritability.
- **PMS and PMDD:** low mood or anxiety in the week before periods.
- **Pregnancy and postpartum:** "baby blues" (tearfulness for 1–2 weeks after birth) are very common. **Postpartum depression** lasts longer and is more intense. It affects **about 1 in 5 Indian mothers**.
- **Perimenopause:** new anxiety, irritability or low mood, often with poor sleep.
- **PCOS:** higher rates of anxiety and depression, partly hormonal and partly due to body-image stress.

## Daily care for your mind
- **Move your body** for 20–30 minutes. It's as effective as medication for mild depression.
- **Morning sunlight** and regular sleep timings.
- **Connect:** talk to a friend, a sister, or the Vijayaa community.
- **Journal:** Vijayaa scores your journal's mood so you can see patterns with your cycle.
- **Breathe:** box breathing (4-4-4-4) calms the nervous system in 2 minutes.

## When to seek help
Reach out if, for **2 weeks or more**, you:
- feel hopeless or empty, or can't enjoy anything
- can't sleep, eat or function
- have thoughts of harming yourself or your baby

These are signs of a treatable illness, **not weakness**.

**Tele-MANAS: 14416**. Free, confidential, 24×7 mental health support in Hindi and regional languages. You can also book a counsellor in Vijayaa's Doctors section.`,
        bodyHi: `एस्ट्रोजन और प्रोजेस्टेरोन जैसे हार्मोन सिर्फ़ गर्भाशय पर असर नहीं डालते। वे **सेरोटोनिन, डोपामिन और GABA** को प्रभावित करते हैं, यानी मूड, नींद और शांति के पीछे के रसायन। इसीलिए हार्मोनल पड़ावों पर मूड अक्सर बदलता है।

## मुख्य पड़ाव
- **किशोरावस्था:** तेज़ भावनाएँ, झिझक, चिड़चिड़ापन।
- **PMS और PMDD:** पीरियड से पहले के हफ़्ते में उदासी या घबराहट।
- **गर्भावस्था और प्रसव के बाद:** "बेबी ब्लूज़" (जन्म के बाद 1–2 हफ़्ते रोना आना) बहुत आम है। **प्रसवोत्तर अवसाद** ज़्यादा लंबा और तीव्र होता है। यह **लगभग 5 में से 1 भारतीय माँ** को प्रभावित करता है।
- **पेरीमेनोपॉज़:** नई घबराहट, चिड़चिड़ापन या उदासी, अक्सर कम नींद के साथ।
- **PCOS:** घबराहट और अवसाद की ज़्यादा दर, कुछ हार्मोनल और कुछ शरीर की छवि के तनाव से।

## मन की रोज़ की देखभाल
- 20–30 मिनट **शरीर को हिलाएँ-डुलाएँ**। हल्के अवसाद में यह दवा जितना असरदार है।
- **सुबह की धूप** और सोने का नियमित समय।
- **जुड़ें:** किसी सहेली, बहन, या विजया समुदाय से बात करें।
- **डायरी लिखें:** विजया आपकी डायरी के मूड का स्कोर देता है ताकि आप चक्र के साथ पैटर्न देख सकें।
- **साँस लें:** बॉक्स ब्रीदिंग (4-4-4-4) 2 मिनट में तंत्रिका तंत्र को शांत करती है।

## कब मदद लें
अगर **2 हफ़्ते या ज़्यादा** से:
- निराशा या ख़ालीपन लगता है, या किसी चीज़ में आनंद नहीं आता
- सो, खा या काम नहीं कर पातीं
- ख़ुद को या बच्चे को नुकसान पहुँचाने के विचार आते हैं

ये एक इलाज योग्य बीमारी के संकेत हैं, **कमज़ोरी नहीं**।

**टेली-मानस: 14416**। हिंदी और क्षेत्रीय भाषाओं में मुफ़्त, गोपनीय, 24×7 मानसिक स्वास्थ्य सहायता। आप विजया के Doctors सेक्शन में काउंसलर भी बुक कर सकती हैं।`,
      },
    ],
  },
  {
    slug: 'rights',
    titleEn: 'Your Rights & Schemes',
    titleHi: 'आपके अधिकार और योजनाएँ',
    descEn: 'Reproductive rights in India and the government schemes you can use.',
    descHi: 'भारत में प्रजनन अधिकार और सरकारी योजनाएँ जिनका आप लाभ ले सकती हैं।',
    icon: 'Scale',
    color: '#0F5E5A',
    stages: ALL,
    articles: [
      {
        slug: 'your-reproductive-rights',
        titleEn: 'Your reproductive health rights in India',
        titleHi: 'भारत में आपके प्रजनन स्वास्थ्य अधिकार',
        summaryEn: 'Consent, privacy, safe abortion, maternity benefits and dignity at work.',
        summaryHi: 'सहमति, निजता, सुरक्षित गर्भपात, मातृत्व लाभ और काम पर सम्मान।',
        readMins: 5,
        tags: ['rights', 'law', 'schemes'],
        bodyEn: `Knowing your rights helps you ask for the care you deserve.

## Consent and privacy
- No medical procedure, including contraception, sterilisation or an internal exam, should happen **without your informed consent**.
- Your health information is confidential. You have the right to see your own medical records.

## Safe and legal abortion
Under the **Medical Termination of Pregnancy (MTP) Act** (amended 2021):
- Abortion is legal up to **20 weeks** on the opinion of one doctor.
- It is legal up to **24 weeks** for certain groups, such as survivors of rape, minors, or a change in marital status.
- Beyond that, it is allowed for serious foetal abnormalities, with a medical board's approval.
- **Unmarried women have the same rights** (Supreme Court, 2022).
- An adult woman does not need her husband's or family's consent.
- It is free at government hospitals and must be done by a registered provider.

## Maternity and workplace rights
- **Maternity Benefit Act:** 26 weeks of paid maternity leave for the first two children, in establishments with 10+ employees.
- **POSH Act, 2013:** protection from sexual harassment at work, through an Internal Committee.
- Some states and companies offer **menstrual leave**. Ask your employer about their policy.

## Government schemes you can use
- **Menstrual Hygiene Scheme:** subsidised pads for adolescent girls
- **Jan Aushadhi Suvidha:** ₹1 biodegradable pads
- **RKSK:** adolescent friendly health clinics and counselling
- **JSY, JSSK, PMMVY:** support for pregnancy and free delivery
- **Ayushman Bharat PM-JAY:** health cover up to ₹5 lakh per family per year
- **Mission Parivar Vikas / free contraception:** at government facilities

See the **Rural Help** page for details, eligibility and how to apply.

## Dignity
You have the right to be treated with respect, in your language, without judgement about your age, marital status, caste, religion or income. If that doesn't happen, you can complain to the hospital superintendent, the district health officer, or the **National Commission for Women (7827170170)**.`,
        bodyHi: `अपने अधिकार जानने से आप वह देखभाल माँग सकती हैं जिसकी आप हक़दार हैं।

## सहमति और निजता
- कोई भी चिकित्सा प्रक्रिया, जिसमें गर्भनिरोध, नसबंदी या आंतरिक जाँच शामिल है, **आपकी सूचित सहमति के बिना** नहीं होनी चाहिए।
- आपकी स्वास्थ्य जानकारी गोपनीय है। आपको अपने मेडिकल रिकॉर्ड देखने का अधिकार है।

## सुरक्षित और क़ानूनी गर्भपात
**मेडिकल टर्मिनेशन ऑफ़ प्रेग्नेंसी (MTP) अधिनियम** (2021 संशोधन) के तहत:
- एक डॉक्टर की राय पर **20 हफ़्ते** तक गर्भपात क़ानूनी है।
- कुछ समूहों के लिए यह **24 हफ़्ते** तक क़ानूनी है, जैसे बलात्कार पीड़िता, नाबालिग, या वैवाहिक स्थिति में बदलाव।
- इसके बाद, गंभीर भ्रूण असामान्यता में मेडिकल बोर्ड की मंज़ूरी से अनुमति है।
- **अविवाहित महिलाओं के भी समान अधिकार** हैं (सुप्रीम कोर्ट, 2022)।
- वयस्क महिला को पति या परिवार की सहमति की ज़रूरत नहीं।
- सरकारी अस्पतालों में यह मुफ़्त है और पंजीकृत डॉक्टर द्वारा ही होना चाहिए।

## मातृत्व और कार्यस्थल अधिकार
- **मातृत्व लाभ अधिनियम:** 10+ कर्मचारियों वाले संस्थानों में पहले दो बच्चों के लिए 26 हफ़्ते का सवेतन मातृत्व अवकाश।
- **POSH अधिनियम, 2013:** आंतरिक समिति के ज़रिए कार्यस्थल पर यौन उत्पीड़न से सुरक्षा।
- कुछ राज्य और कंपनियाँ **मासिक धर्म अवकाश** देती हैं। अपने नियोक्ता से उनकी नीति के बारे में पूछें।

## सरकारी योजनाएँ जिनका लाभ ले सकती हैं
- **मासिक धर्म स्वच्छता योजना:** किशोरियों के लिए रियायती पैड
- **जन औषधि सुविधा:** ₹1 वाले बायोडिग्रेडेबल पैड
- **RKSK:** किशोर-अनुकूल स्वास्थ्य क्लिनिक और काउंसलिंग
- **JSY, JSSK, PMMVY:** गर्भावस्था सहायता और मुफ़्त प्रसव
- **आयुष्मान भारत PM-JAY:** प्रति परिवार प्रति वर्ष ₹5 लाख तक का स्वास्थ्य कवर
- **मिशन परिवार विकास / मुफ़्त गर्भनिरोध:** सरकारी केंद्रों पर

विवरण, पात्रता और आवेदन के तरीके के लिए **Rural Help** पेज देखें।

## सम्मान
आपको अपनी भाषा में, उम्र, वैवाहिक स्थिति, जाति, धर्म या आय के बारे में बिना किसी निर्णय के, सम्मान से इलाज पाने का अधिकार है। ऐसा न हो तो आप अस्पताल अधीक्षक, ज़िला स्वास्थ्य अधिकारी, या **राष्ट्रीय महिला आयोग (7827170170)** से शिकायत कर सकती हैं।`,
      },
    ],
  },
  {
    slug: 'supporters',
    titleEn: 'For Boys, Men & Supporters',
    titleHi: 'लड़कों, पुरुषों और साथियों के लिए',
    descEn: 'Reproductive health is everyone\'s business. How to understand and support.',
    descHi: 'प्रजनन स्वास्थ्य सबका विषय है। कैसे समझें और साथ दें।',
    icon: 'Users',
    color: '#1D4ED8',
    stages: ['SUPPORTER', 'MENSTRUATING', 'PERIMENOPAUSE', 'MENOPAUSE'],
    articles: [
      {
        slug: 'how-to-be-a-supporter',
        titleEn: 'How to be a real supporter',
        titleHi: 'सच्चे साथी कैसे बनें',
        summaryEn: 'For partners, fathers, brothers, sons, friends and colleagues.',
        summaryHi: 'पति/साथी, पिता, भाई, बेटे, दोस्त और सहकर्मियों के लिए।',
        readMins: 4,
        tags: ['supporters', 'men', 'stigma'],
        bodyEn: `Reproductive health education in India is often limited to girls. Silence among men keeps stigma alive. When boys and men understand periods, PCOS, pregnancy and menopause, homes and workplaces become healthier for everyone.

## Learn the basics
- A **period** is the monthly shedding of the uterine lining. It's healthy biology, not impurity or illness.
- **PMS** can bring real pain, fatigue and mood changes. It's hormonal, not "drama".
- **PCOS** and **endometriosis** are common medical conditions that need proper care.
- **Menopause**, around age 45–52, can bring hot flashes, sleeplessness and mood changes for years.
- **Infertility** affects men too. About half of cases involve a male factor.

## What support looks like

**At home:**
- Buy pads without awkwardness, and keep a hot-water bottle ready.
- Take over chores on painful days.
- Never mock mood changes.

**As a partner:**
- Ask what helps.
- Go to doctor appointments together.
- Share the contraception responsibility, and get tested together if conceiving is hard.

**As a father or brother:**
- Make periods a normal topic.
- Make sure your daughter or sister has pads and a clean toilet at school.

**At work:**
- Support clean washrooms with dustbins and a pad dispenser.
- Respect leave for health reasons.
- Call out jokes that shame women's bodies.

## Challenge myths
Restrictions around the kitchen, temples, touching pickle, or sleeping separately have **no scientific basis**. They hurt girls' education, health and dignity.

## Get involved
Join a **Vijayaa pad drive or school session**. Men volunteering visibly is one of the most powerful ways to break the stigma.`,
        bodyHi: `भारत में प्रजनन स्वास्थ्य शिक्षा अक्सर लड़कियों तक सीमित रहती है। पुरुषों की चुप्पी कलंक को ज़िंदा रखती है। जब लड़के और पुरुष पीरियड, PCOS, गर्भावस्था और मेनोपॉज़ समझते हैं, तो घर और कार्यस्थल सबके लिए स्वस्थ बनते हैं।

## बुनियादी बातें जानें
- **पीरियड** गर्भाशय की परत का मासिक रूप से निकलना है। यह स्वस्थ जीव-विज्ञान है, अशुद्धि या बीमारी नहीं।
- **PMS** से असली दर्द, थकान और मूड बदलाव होते हैं। यह हार्मोनल है, "ड्रामा" नहीं।
- **PCOS** और **एंडोमेट्रियोसिस** आम चिकित्सीय स्थितियाँ हैं जिनकी सही देखभाल ज़रूरी है।
- **मेनोपॉज़**, लगभग 45–52 की उम्र में, सालों तक हॉट फ़्लैश, नींद न आना और मूड बदलाव ला सकता है।
- **बांझपन** पुरुषों में भी होता है। लगभग आधे मामलों में पुरुष कारण शामिल होता है।

## साथ देना कैसा दिखता है

**घर पर:**
- बिना झिझक पैड ख़रीदें, और गर्म पानी की बोतल तैयार रखें।
- दर्द वाले दिनों में घर के काम संभालें।
- मूड बदलने का कभी मज़ाक न उड़ाएँ।

**साथी के रूप में:**
- पूछें कि क्या मदद करता है।
- डॉक्टर के पास साथ जाएँ।
- गर्भनिरोध की ज़िम्मेदारी बाँटें, और गर्भधारण में कठिनाई हो तो साथ में जाँच कराएँ।

**पिता या भाई के रूप में:**
- पीरियड को सामान्य विषय बनाएँ।
- पक्का करें कि बेटी या बहन के पास स्कूल में पैड और साफ़ शौचालय हो।

**काम पर:**
- कूड़ेदान और पैड डिस्पेंसर वाले साफ़ वॉशरूम का समर्थन करें।
- स्वास्थ्य कारणों से छुट्टी का सम्मान करें।
- महिलाओं के शरीर पर शर्मिंदा करने वाले मज़ाक का विरोध करें।

## मिथकों को चुनौती दें
रसोई, मंदिर, अचार छूने, या अलग सोने की पाबंदियों का **कोई वैज्ञानिक आधार नहीं** है। ये लड़कियों की पढ़ाई, सेहत और सम्मान को नुकसान पहुँचाती हैं।

## जुड़ें
**विजया पैड ड्राइव या स्कूल सत्र** में शामिल हों। पुरुषों का खुलकर स्वयंसेवा करना कलंक तोड़ने का सबसे ताक़तवर तरीका है।`,
        quiz: [
          { qEn: 'In infertility cases, how often is a male factor involved?', qHi: 'बांझपन के मामलों में पुरुष कारण कितनी बार होता है?', options: [{ en: 'Never', hi: 'कभी नहीं' }, { en: 'About half the time', hi: 'लगभग आधे मामलों में' }], answer: 1 },
        ],
      },
    ],
  },
];
