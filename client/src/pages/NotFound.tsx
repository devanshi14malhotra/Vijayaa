import { useT } from '../store/app';
import { LinkButton } from '../components/ui';

export default function NotFound() {
  const t = useT();
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <div className="text-6xl">🌸</div>
      <h1 className="mt-4 text-4xl font-bold">{t('Page not found', 'पेज नहीं मिला')}</h1>
      <p className="mt-2 text-muted">{t('The page you\'re looking for doesn\'t exist or has moved.', 'आप जो पेज ढूँढ रही हैं वह मौजूद नहीं है या हट गया है।')}</p>
      <div className="mt-6 flex gap-2">
        <LinkButton to="/">{t('Go home', 'होम जाएँ')}</LinkButton>
        <LinkButton to="/sakhi" variant="secondary">{t('Ask Sakhi', 'सखी से पूछें')}</LinkButton>
      </div>
    </div>
  );
}
