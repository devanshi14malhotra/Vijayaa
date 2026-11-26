import { useState } from 'react';
import { Send, Star } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../lib/api';
import { useT } from '../store/app';
import { Button, Card, ErrorNote, Field, PageHeader } from '../components/ui';

export default function Feedback() {
  const t = useT();
  const [kind, setKind] = useState<'SUGGESTION' | 'BUG' | 'CONTENT' | 'PRAISE'>('SUGGESTION');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const kinds = [
    { id: 'SUGGESTION' as const, label: t('💡 Idea / suggestion', '💡 सुझाव') },
    { id: 'CONTENT' as const, label: t('📚 Topic you want covered', '📚 विषय जो आप चाहती हैं') },
    { id: 'BUG' as const, label: t('🐞 Something isn\'t working', '🐞 कुछ काम नहीं कर रहा') },
    { id: 'PRAISE' as const, label: t('💛 Something you love', '💛 जो आपको पसंद है') },
  ];
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow={t('Suggestion box', 'सुझाव पेटी')} title={t('Help shape Vijayaa', 'विजया को बेहतर बनाएँ')} subtitle={t('Vijayaa grows with its community. Tell us what would help you, your family or your village.', 'विजया अपने समुदाय के साथ बढ़ता है। बताएँ कि आपकी, आपके परिवार या गाँव की मदद क्या करेगा।')} />
      <Card className="p-6">
        {done ? (
          <div className="py-8 text-center">
            <div className="text-5xl">🙏</div>
            <h2 className="mt-2 text-2xl font-bold">{t('Thank you!', 'धन्यवाद!')}</h2>
            <p className="mt-1 text-muted">{t('Every suggestion is read by our team.', 'हर सुझाव हमारी टीम पढ़ती है।')}</p>
            <Button className="mt-4" variant="secondary" onClick={() => { setDone(false); setMessage(''); setRating(0); }}>{t('Send another', 'एक और भेजें')}</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {kinds.map((k) => <button key={k.id} onClick={() => setKind(k.id)} className={clsx('chip', kind === k.id && 'chip-on')}>{k.label}</button>)}
            </div>
            <Field label={t('Your message', 'आपका संदेश')}>
              <textarea className="field min-h-36" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3000} />
            </Field>
            <div>
              <span className="label">{t('How helpful is Vijayaa so far? (optional)', 'अब तक विजया कितना मददगार है? (वैकल्पिक)')}</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setRating(n === rating ? 0 : n)} aria-label={`${n} stars`}>
                    <Star className={clsx('size-8', n <= rating ? 'fill-saffron-400 text-saffron-400' : 'text-line')} />
                  </button>
                ))}
              </div>
            </div>
            <ErrorNote error={error} />
            <Button className="w-full" loading={busy} disabled={message.trim().length < 5} icon={<Send className="size-4" />} onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await api.post('/outreach/feedback', { kind, message, rating: rating || undefined });
                setDone(true);
              } catch (e) { setError(e); } finally { setBusy(false); }
            }}>{t('Send', 'भेजें')}</Button>
          </div>
        )}
      </Card>
    </div>
  );
}
