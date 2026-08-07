import { Link, useLocation } from 'react-router-dom';

import { t, type Locale } from '../i18n';
import { UI_ASSETS } from '../uiAssets';

const GITHUB_REPOSITORY_URL = 'https://github.com/Mozalic/yanineko-test';

export function SiteBanner({ locale }: { locale: Locale }) {
  const { search } = useLocation();

  return (
    <header className="site-banner">
      <div className="site-banner-inner">
        <Link className="site-banner-brand" to={`/${locale}/${search}`}>
          <img
            className="site-banner-icon"
            src={UI_ASSETS.siteBadge}
            alt=""
            width="40"
            height="40"
          />
          <span className="site-banner-title">{t(locale, 'app.title')}</span>
        </Link>

        <a
          className="site-banner-github"
          href={GITHUB_REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>GitHub</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>
  );
}
