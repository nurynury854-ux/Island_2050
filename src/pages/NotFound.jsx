import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function NotFound() {
  const { t } = useLang();
  return (
    <div className="container page-header" style={{ minHeight: '60vh' }}>
      <span className="kicker">404</span>
      <h1>{t('Lost at sea 🌊')}</h1>
      <p>{t('This page doesn’t exist, or the tide took it.')}</p>
      <Link to="/" className="btn btn-primary">
        {t('Back to shore')}
      </Link>
    </div>
  );
}
