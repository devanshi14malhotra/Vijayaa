import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Star, Video, Languages, MapPin, BadgeCheck } from 'lucide-react';
import clsx from 'clsx';
import { api, qs } from '../../lib/api';
import { useApp, useT } from '../../store/app';
import { Avatar, Badge, PageHeader, SampleTag, Spinner, Empty } from '../../components/ui';
import { SPECIALIZATIONS, fmtDateTime } from '../../lib/constants';
import type { Doctor } from '../../lib/types';

export default function Doctors() {
  const t = useT();
  const { lang, user } = useApp();
  const [spec, setSpec] = useState('All');
  const [language, setLanguage] = useState('');
  const [free, setFree] = useState(false);
  const [q, setQ] = useState('');
  const lat = user?.profile?.lat ?? undefined;
  const lng = user?.profile?.lng ?? undefined;
  const docs = useQuery({ queryKey: ['doctors', spec, language, free, q, lat, lng], queryFn: () => api.get<{ doctors: Doctor[]; specializations: string[] }>(`/care/doctors${qs({ specialization: spec, language, free: free || undefined, q, lat, lng })}`) });
  const rural = user?.profile?.areaType === 'RURAL';

  return (
    <div>
      <PageHeader eyebrow={t('Doctors', 'डॉक्टर')} title={t('Consult a verified specialist', 'सत्यापित विशेषज्ञ से परामर्श')} subtitle={t('Video, phone or in-person consults with gynaecologists, endocrinologists, nutritionists and counsellors who listen.', 'स्त्री रोग विशेषज्ञ, एंडोक्राइनोलॉजिस्ट, पोषण विशेषज्ञ और काउंसलर से वीडियो, फ़ोन या आमने-सामने परामर्श — जो सुनते हैं।')} />
      {rural && (
        <div className="mb-4 rounded-2xl bg-saffron-50 px-4 py-3 text-sm font-semibold">
          💛 {t('Many doctors on Vijayaa offer free consults for rural users — fees shown already include this.', 'विजया पर कई डॉक्टर ग्रामीण उपयोगकर्ताओं को मुफ़्त परामर्श देते हैं — दिखाया गया शुल्क इसे शामिल करता है।')}
        </div>
      )}
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input className="field pl-10" placeholder={t('Search by name, clinic or city', 'नाम, क्लिनिक या शहर से खोजें')} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <select className="field sm:w-44" value={language} onChange={(e) => setLanguage(e.target.value)} aria-label={t('Language', 'भाषा')}>
            <option value="">{t('Any language', 'कोई भी भाषा')}</option>
            {['Hindi', 'English', 'Marathi', 'Kannada', 'Tamil', 'Bengali', 'Urdu', 'Rajasthani', 'Telugu'].map((l) => <option key={l}>{l}</option>)}
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold">
            <input type="checkbox" className="size-4 accent-teal-700" checked={free} onChange={(e) => setFree(e.target.checked)} /> {t('Free / rural-free', 'मुफ़्त / ग्रामीण-मुफ़्त')}
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', ...Object.keys(SPECIALIZATIONS)].map((s) => (
            <button key={s} onClick={() => setSpec(s)} className={clsx('chip', spec === s && 'chip-on')}>{s === 'All' ? t('All', 'सभी') : SPECIALIZATIONS[s][lang]}</button>
          ))}
        </div>
      </div>
      {docs.isLoading ? (
        <Spinner />
      ) : docs.data?.doctors.length === 0 ? (
        <Empty title={t('No doctors match', 'कोई डॉक्टर मेल नहीं खाता')} text={t('Try removing a filter.', 'कोई फ़िल्टर हटाकर देखें।')} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {docs.data?.doctors.map((d) => (
            <Link key={d.id} to={`/doctors/${d.id}`} className="card flex gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
              <Avatar name={d.user.name} color={d.user.avatarColor} size={56} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-display text-lg font-bold">{d.user.name} <BadgeCheck className="size-4 text-teal-600" aria-label="Verified" /></div>
                    <div className="text-sm font-semibold text-teal-700">{SPECIALIZATIONS[d.specialization]?.[lang] ?? d.specialization} · {d.experienceYrs} {t('yrs', 'वर्ष')}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold">{d.effectiveFee === 0 ? <span className="text-teal-700">{t('Free', 'मुफ़्त')}</span> : `₹${d.effectiveFee}`}</div>
                    <div className="flex items-center justify-end gap-0.5 text-xs font-bold text-saffron-600"><Star className="size-3 fill-current" />{d.rating}</div>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{d.city}{d.distanceKm != null ? ` · ${d.distanceKm} km` : ''}</span>
                  <span className="inline-flex items-center gap-1"><Languages className="size-3.5" />{d.languages.join(', ')}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {d.teleconsult && <Badge tone="teal"><Video className="size-3" />{t('Video consult', 'वीडियो परामर्श')}</Badge>}
                  {d.freeForRural && d.fee > 0 && <Badge tone="saffron">{t('Free for rural', 'ग्रामीण के लिए मुफ़्त')}</Badge>}
                  {d.nextSlot && <span className="text-xs font-semibold text-muted">{t('Next:', 'अगला:')} {fmtDateTime(d.nextSlot, lang)}</span>}
                  <SampleTag show={d.isSample} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
