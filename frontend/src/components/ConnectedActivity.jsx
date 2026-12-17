import { LinkedText } from './PortfolioWork.jsx';
import { webUrl } from '../data/projects.js';

function Heatmap({ days }) {
  const first = new Date(days[0].date + 'T00:00:00Z');
  const start = first.getTime() - first.getUTCDay() * 86400000;
  return (
    <div className="overflow-x-auto">
      <div
        className="contribution-map"
        role="img"
        aria-label="GitHub contribution activity by day. Darker squares indicate more activity."
      >
        {days.map(({ date, level }) => {
          const offset = (Date.parse(date) - start) / 86400000;
          return (
            <span
              key={date}
              title={date + ' · Activity level ' + level + '/4'}
              style={{
                gridColumn: Math.floor(offset / 7) + 1,
                gridRow: (offset % 7) + 1,
                '--level': level,
              }}
            />
          );
        })}
      </div>
      <small>Less activity → More activity</small>
    </div>
  );
}

export function ConnectedActivity({ items = [] }) {
  if (!items.length) return null;
  return (
    <section className="connected-activity" id="connected-activity">
      <h2>Activity &amp; profiles</h2>
      {items.map(({ platform, url, text, showActivity, calendar = [] }) => (
        <article key={platform}>
          <h3>{platform}</h3>
          {calendar.length > 0 && <Heatmap days={calendar} />}
          {text && (
            <ul>
              {text.split(/\n\s*\n/).map((entry, index) => (
                <li key={index}>
                  <LinkedText text={entry} />
                </li>
              ))}
            </ul>
          )}
          {showActivity && webUrl(url) && (
            <a href={webUrl(url)} target="_blank" rel="noreferrer">
              View {platform} profile ↗
            </a>
          )}
        </article>
      ))}
    </section>
  );
}
