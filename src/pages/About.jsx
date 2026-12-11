// About page. The creator and "why" texts are Nury's own words.
import CitizenAvatar from '../components/CitizenAvatar.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import './Content.css';

const TECH = [
  ['React', 'builds the interface from reusable components'],
  ['Vite', 'runs the development server and builds the site'],
  ['React Router', 'gives each page its own URL'],
  ['Framer Motion', 'animations: pop-ups, meters, the island'],
  ['Recharts', 'the charts on the results page'],
  ['SVG', 'the island map is drawn entirely in code'],
  ['Three.js', 'the 3D island'],
  ['Web Audio API', 'the sounds are generated in code, with no audio files'],
  ['localStorage', 'saves your game and past results in the browser'],
  ['Supabase', 'the online database behind the global leaderboard'],
];

export default function About() {
  const { t } = useLang();
  return (
    <div className="content-page">
      <header className="container page-header">
        <span className="kicker">{t('About')}</span>
        <h1>{t('Behind Island 2050')}</h1>
        <p>{t('A Web Programming final project about the UN Sustainable Development Goals.')}</p>
      </header>

      <div className="container about">
        <section className="card about-creator">
          <CitizenAvatar id="advisor" mood="happy" size={120} showBadge={false} />
          <div>
            <h2>{t('The creator')}</h2>
            <p>
              {t(
                'My name is Nursoltan (Nury), and I’m currently an Informatics student at YZU.',
              )}
            </p>
          </div>
        </section>

        <section className="card">
          <h2>{t('Why I made this')}</h2>
          <p>
            {t(
              'Well, I’ve always wondered why some politicians make certain decisions, and what would have happened if they had made the decision I wanted. So I made a game, or you could say a simulator, that simulates the decisions you make and shows you their results and consequences.',
            )}
          </p>
          <p>
            {t(
              'This way, players can learn and realize that every decision has a reason behind it, because it affects something else. Every SDG improvement leads to something else being affected. The main message I want players to take away is that sustainability is about tradeoffs, and everything requires a sacrifice.',
            )}
          </p>
          <p>
            {t(
              'As for why an island: managing an entire country would be complicated, so a simple island is a good starting point, hehehe.',
            )}
          </p>
        </section>

        <section className="card">
          <h2>{t('How it was built')}</h2>
          <ul className="tech-list">
            {TECH.map(([name, what]) => (
              <li key={name}>
                <b>{name}</b> {t(what)}
              </li>
            ))}
          </ul>
          <p className="muted">
            {t(
              'The game’s rules live in plain JavaScript files (the “engine”), separate from the interface. Policies, events and citizens are data, so new content can be added without changing the code. Parts of the React code were written with the help of an AI coding assistant.',
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
