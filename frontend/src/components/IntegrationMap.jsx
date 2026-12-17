import { useState } from 'react';
import {
  SiGithub,
  SiMedium,
  SiHashnode,
  SiDevdotto,
  SiStackoverflow,
  SiLeetcode,
  SiCodeforces,
} from 'react-icons/si';
import { FaLinkedin } from 'react-icons/fa';
import { BrandMark } from './Brand.jsx';

const services = [
  ['GitHub', SiGithub, '#24292f', 'Import your latest public repositories and their descriptions.'],
  ['Medium', SiMedium, '#181818', 'Show your recent Medium stories with links to the originals.'],
  ['Dev.to', SiDevdotto, '#181818', 'Add recent articles from your Dev.to profile.'],
  ['Hashnode', SiHashnode, '#2962ff', 'Import blog posts using your Hashnode publication domain.'],
  ['LinkedIn', FaLinkedin, '#0a66c2', 'Add a link to your professional profile.'],
  ['LeetCode', SiLeetcode, '#db8704', 'Show solved problems by difficulty.'],
  ['Codeforces', SiCodeforces, '#2569ad', 'Display your current contest rank and rating.'],
  ['Stack Overflow', SiStackoverflow, '#ee7415', 'Show your reputation and link to your profile.'],
];

function Connections({ right, selected }) {
  return (
    <svg
      aria-hidden="true"
      className={'connections' + (right ? ' reversed' : '')}
      viewBox="0 0 200 320"
      preserveAspectRatio="none"
    >
      {[40, 120, 200, 280].map((y, i) => {
        const path = 'M0 ' + y + ' C112 ' + y + ' 88 ' + (130 + i * 20) + ' 200 ' + (130 + i * 20);
        const index = i + (right ? 4 : 0);
        return (
          <g key={y} className={selected === index ? 'lit' : ''}>
            <path d={path} />
            <path
              className="signal"
              pathLength="100"
              d={path}
              style={{ animationDelay: -(index * 1.3) + 's' }}
            />
          </g>
        );
      })}
    </svg>
  );
}

export function IntegrationMap({ children }) {
  const Heading = children ? 'h1' : 'h2';
  const [selected, select] = useState(null);
  return (
    <section id="integrations" className="integration-map" aria-labelledby="integrations-title">
      <div className="kicker">Integrations</div>
      <Heading id="integrations-title">Bring your work together.</Heading>
      {children}
      <div className="network">
        <Connections selected={selected} />
        <Connections selected={selected} right />
        <div className="network-core">
          <BrandMark />
          <strong>YourFolio</strong>
        </div>
        {services.map(([name, Icon, color], index) => (
          <button
            key={name}
            type="button"
            className="platform-node"
            aria-pressed={selected === index}
            aria-controls="platform-description"
            style={{ gridColumn: index < 4 ? 1 : 5, gridRow: (index % 4) + 1 }}
            onClick={() => select(selected === index ? null : index)}
          >
            <Icon aria-hidden="true" color={color} />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <p id="platform-description" aria-live="polite">
        {selected === null ? (
          'Select a platform to see what you can add.'
        ) : (
          <>
            <strong>{services[selected][0]}</strong> · {services[selected][3]}
          </>
        )}
      </p>
    </section>
  );
}
