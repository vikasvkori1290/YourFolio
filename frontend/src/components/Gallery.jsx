import { TiltCard } from './ui/TiltCard.jsx';
import { ArrowUpRight } from 'lucide-react';
import { Portfolio } from './Portfolio.jsx';
import { sample, themes } from '../data/portfolio.js';

export function Gallery({ pick, selected }) {
  return (
    <div className="gallery">
      {themes.map(([title], i) => (
        <button
          aria-label={'Choose ' + title}
          aria-pressed={selected === undefined ? undefined : selected === i}
          key={title}
          onClick={() => pick(i)}
        >
          <TiltCard max={selected === undefined ? 7 : 0}>
            <div inert>
              <Portfolio draft={{ ...sample, theme: i }} mini />
            </div>
          </TiltCard>
          <strong>
            {title}{' '}
            {selected === i ? (
              <span className="text-sm text-green-800">Selected ✓</span>
            ) : (
              <ArrowUpRight size={17} />
            )}
          </strong>
        </button>
      ))}
    </div>
  );
}
