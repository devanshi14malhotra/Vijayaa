import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { Send, Mic, MicOff, Volume2, VolumeX, Trash2, ShieldCheck, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../lib/api';
import { listen, speak, speechSupported, stopSpeaking } from '../lib/speech';
import { useApp, useT } from '../store/app';
import { Button, toast } from '../components/ui';

interface Msg {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  provider?: string | null;
  chips?: { label: string; link?: string }[];
  urgent?: boolean;
}

const STARTERS: Record<string, { en: string; hi: string }[]> = {
  default: [
    { en: 'Why do I get cramps and what helps?', hi: 'मुझे ऐंठन क्यों होती है और क्या मदद करता है?' },
    { en: 'Is my cycle length normal?', hi: 'क्या मेरा चक्र सामान्य है?' },
    { en: 'I feel anxious before my period', hi: 'पीरियड से पहले मुझे घबराहट होती है' },
    { en: 'Where can I get cheap pads?', hi: 'सस्ते पैड कहाँ मिलेंगे?' },
  ],
  PRE_MENARCHE: [
    { en: 'What will my first period feel like?', hi: 'पहला पीरियड कैसा लगेगा?' },
    { en: 'What should I keep in my school bag?', hi: 'स्कूल बैग में क्या रखूँ?' },
    { en: 'Is white discharge normal?', hi: 'क्या सफ़ेद पानी आना सामान्य है?' },
    { en: 'How do I use a pad?', hi: 'पैड कैसे लगाते हैं?' },
  ],
  PERIMENOPAUSE: [
    { en: 'How do I manage hot flashes?', hi: 'हॉट फ़्लैश कैसे संभालूँ?' },
    { en: 'Is HRT safe for me?', hi: 'क्या HRT मेरे लिए सुरक्षित है?' },
    { en: 'I can\'t sleep at night', hi: 'रात को नींद नहीं आती' },
    { en: 'My periods are irregular now', hi: 'अब मेरे पीरियड अनियमित हैं' },
  ],
  MENOPAUSE: [
    { en: 'How do I protect my bones?', hi: 'हड्डियाँ कैसे मज़बूत रखूँ?' },
    { en: 'Vaginal dryness — what helps?', hi: 'योनि में सूखापन — क्या करूँ?' },
    { en: 'I feel low since menopause', hi: 'मेनोपॉज़ के बाद मन उदास रहता है' },
    { en: 'Is spotting after menopause okay?', hi: 'मेनोपॉज़ के बाद धब्बे आना ठीक है?' },
  ],
  TRYING_TO_CONCEIVE: [
    { en: 'When is my fertile window?', hi: 'मेरी फ़र्टाइल विंडो कब है?' },
    { en: 'What should I eat before pregnancy?', hi: 'गर्भधारण से पहले क्या खाऊँ?' },
    { en: 'Can PCOS affect pregnancy?', hi: 'क्या PCOS से गर्भधारण पर असर पड़ता है?' },
    { en: 'When should we see a doctor?', hi: 'हमें डॉक्टर से कब मिलना चाहिए?' },
  ],
  SUPPORTER: [
    { en: 'How can I support my sister during periods?', hi: 'पीरियड में बहन का साथ कैसे दूँ?' },
    { en: 'How do I talk to my daughter about periods?', hi: 'बेटी से पीरियड के बारे में कैसे बात करूँ?' },
    { en: 'What is PCOS?', hi: 'PCOS क्या है?' },
    { en: 'My mother has hot flashes — what helps?', hi: 'माँ को हॉट फ़्लैश होते हैं — क्या मदद करेगा?' },
  ],
};

const GUEST_KEY = 'vj_guest_chat';

export default function Sakhi() {
  const t = useT();
  const { user, lang } = useApp();
  const qc = useQueryClient();
  const [msgs, setMsgs] = useState<Msg[]>(() => (user ? [] : JSON.parse(sessionStorage.getItem(GUEST_KEY) ?? '[]')));
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const stopRef = useRef<() => void>(() => {});
  const endRef = useRef<HTMLDivElement>(null);

  const history = useQuery({ queryKey: ['chat'], queryFn: () => api.get<{ messages: Msg[] }>('/chat'), enabled: !!user });
  useEffect(() => {
    if (history.data) setMsgs(history.data.messages);
  }, [history.data]);
  useEffect(() => {
    if (!user) sessionStorage.setItem(GUEST_KEY, JSON.stringify(msgs.slice(-30)));
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, user]);
  useEffect(() => () => stopSpeaking(), []);

  const starters = STARTERS[user?.profile?.lifeStage ?? ''] ?? STARTERS.default;

  async function send(text: string) {
    const message = text.trim();
    if (!message || sending) return;
    setInput('');
    const next: Msg[] = [...msgs, { role: 'user', content: message }];
    setMsgs(next);
    setSending(true);
    try {
      const r = await api.post<{ reply: string; provider: string; chips: Msg['chips']; urgent: boolean }>('/chat', {
        message,
        language: lang,
        ...(user ? {} : { history: next.slice(-10, -1).map((m) => ({ role: m.role, content: m.content.slice(0, 3000) })) }),
      });
      setMsgs((m) => [...m, { role: 'assistant', content: r.reply, provider: r.provider, chips: r.chips, urgent: r.urgent }]);
      if (autoSpeak) speak(r.reply, lang);
    } catch (e) {
      toast.error((e as Error).message);
      setMsgs((m) => m.slice(0, -1));
      setInput(message);
    } finally {
      setSending(false);
    }
  }

  function toggleMic() {
    if (listening) {
      stopRef.current();
      setListening(false);
      return;
    }
    setListening(true);
    let finalText = '';
    stopRef.current = listen(
      lang,
      (text, final) => {
        setInput(text);
        if (final) finalText = text;
      },
      (err) => {
        setListening(false);
        if (finalText) send(finalText);
        else if (err && err !== 'no-speech' && err !== 'aborted') toast.error(t('Voice input isn\'t available in this browser.', 'इस ब्राउज़र में आवाज़ इनपुट उपलब्ध नहीं।'));
      },
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-10.5rem)] max-w-3xl flex-col sm:h-[calc(100dvh-8.5rem)]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-rose-400 to-saffron-400 text-2xl shadow-soft">🌸</div>
          <div>
            <h1 className="text-2xl font-bold leading-tight">{t('Sakhi', 'सखी')}</h1>
            <p className="flex items-center gap-1 text-xs font-semibold text-muted">
              <ShieldCheck className="size-3.5 text-teal-600" /> {t('Private · Hindi & English · 24×7', 'निजी · हिंदी और अंग्रेज़ी · 24×7')}
            </p>
          </div>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => {
              setAutoSpeak((s) => !s);
              if (autoSpeak) stopSpeaking();
            }}
            className={clsx('grid size-10 place-items-center rounded-full border', autoSpeak ? 'border-teal-700 bg-teal-700 text-white' : 'border-line bg-white')}
            aria-label={t('Read replies aloud', 'जवाब पढ़कर सुनाएँ')}
            title={t('Read replies aloud', 'जवाब पढ़कर सुनाएँ')}
          >
            {autoSpeak ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </button>
          {msgs.length > 0 && (
            <button
              onClick={async () => {
                if (!confirm(t('Clear this conversation?', 'यह बातचीत मिटाएँ?'))) return;
                if (user) {
                  await api.del('/chat');
                  qc.invalidateQueries({ queryKey: ['chat'] });
                }
                setMsgs([]);
                sessionStorage.removeItem(GUEST_KEY);
              }}
              className="grid size-10 place-items-center rounded-full border border-line bg-white text-muted hover:text-red-600"
              aria-label={t('Clear chat', 'चैट मिटाएँ')}
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div className="card flex-1 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {msgs.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="text-5xl">🌸</div>
            <h2 className="mt-3 text-2xl font-bold">{t(`Namaste${user ? `, ${user.name.split(' ')[0]}` : ''}! I'm Sakhi.`, `नमस्ते${user ? ` ${user.name.split(' ')[0]}` : ''}! मैं सखी हूँ।`)}</h2>
            <p className="mt-1 max-w-md text-muted">{t('Ask me anything about periods, PCOS, pregnancy, menopause, mood — or how to support someone. No question is too small or embarrassing.', 'पीरियड, PCOS, गर्भावस्था, मेनोपॉज़, मूड — या किसी का साथ कैसे दें, कुछ भी पूछें। कोई सवाल छोटा या शर्मनाक नहीं।')}</p>
            <div className="mt-5 grid w-full max-w-lg gap-2 sm:grid-cols-2">
              {starters.map((s) => (
                <button key={s.en} onClick={() => send(s[lang])} className="rounded-2xl border border-line bg-cream px-4 py-3 text-left text-sm font-semibold hover:border-rose-200 hover:bg-rose-50">
                  {s[lang]}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="space-y-4">
          {msgs.map((m, i) => (
            <div key={m.id ?? i} className={clsx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={clsx('max-w-[88%] rounded-3xl px-4 py-3 text-[0.95rem]', m.role === 'user' ? 'rounded-br-md bg-rose-500 text-white' : clsx('rounded-bl-md', m.urgent ? 'border-2 border-red-300 bg-red-50' : 'bg-cream'))}>
                {m.role === 'assistant' ? (
                  <div className="prose-chat">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                )}
                {m.role === 'assistant' && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {m.chips?.map((c) =>
                      c.link ? (
                        <Link key={c.label} to={c.link} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-teal-700 ring-1 ring-teal-200 hover:bg-teal-50">
                          {c.label} →
                        </Link>
                      ) : null,
                    )}
                    <button onClick={() => speak(m.content, lang)} className="rounded-full p-1 text-muted hover:text-teal-700" aria-label={t('Read aloud', 'पढ़कर सुनाएँ')}>
                      <Volume2 className="size-3.5" />
                    </button>
                    {m.provider && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted/80" title={t('Which engine answered', 'किस इंजन ने जवाब दिया')}>
                        {m.provider === 'rules' ? t('offline answers', 'ऑफ़लाइन जवाब') : <><Sparkles className="inline size-3" /> AI</>}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="flex gap-1 rounded-3xl rounded-bl-md bg-cream px-4 py-4">
                {[0, 1, 2].map((i) => <span key={i} className="size-2 animate-bounce rounded-full bg-rose-400" style={{ animationDelay: `${i * 0.15}s` }} />)}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-3 flex items-end gap-2"
      >
        {speechSupported() && (
          <button type="button" onClick={toggleMic} className={clsx('grid size-12 shrink-0 place-items-center rounded-full border transition', listening ? 'animate-pulse border-rose-500 bg-rose-500 text-white' : 'border-line bg-white text-ink hover:bg-rose-50')} aria-label={t('Speak your question', 'अपना सवाल बोलें')}>
            {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </button>
        )}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          maxLength={2000}
          placeholder={listening ? t('Listening…', 'सुन रही हूँ…') : t('Type or speak your question…', 'अपना सवाल लिखें या बोलें…')}
          className="field max-h-32 min-h-12 flex-1 resize-none rounded-3xl py-3"
        />
        <Button type="submit" variant="rose" className="size-12 shrink-0 !px-0" disabled={!input.trim()} loading={sending} aria-label={t('Send', 'भेजें')}>
          {!sending && <Send className="size-5" />}
        </Button>
      </form>
      <p className="mt-2 text-center text-[11px] text-muted">
        {t('Sakhi is a companion, not a doctor. For emergencies call 112.', 'सखी एक साथी है, डॉक्टर नहीं। आपात स्थिति में 112 पर कॉल करें।')}
        {!user && <> · <Link to="/signup" className="font-bold text-teal-700">{t('Sign up to save chats', 'चैट सहेजने के लिए साइन अप करें')}</Link></>}
      </p>
    </div>
  );
}
