import { useId } from 'react';

const repeat = (count, draw) => Array.from({ length: count }, (_, index) => draw(index));
const random = (n) => Math.abs(Math.sin(n * 42.61) * 4532.321) % 1;

function Landscape({ night }) {
  const shades = night
    ? ['#e69a83', '#be6473', '#733f65', '#3d254b', '#201935']
    : ['#c4d9b7', '#91b49b', '#588e7b', '#306755', '#113e35'];
  return (
    <>
      <circle cx="430" cy="130" r="76" fill={night ? '#ffdfad' : '#ffbe69'} />
      {shades.map((color, i) => {
        const ridge = (x) =>
          175 +
          i * 40 +
          38 * Math.sin(x / 92 + i * 1.65) +
          15 * Math.cos(x / 36 + i) +
          7 * Math.sin(x / 10 + i) +
          random(x + i) * 7;
        return (
          <g key={color} fill={color}>
            <path
              d={
                'M-4 430 ' +
                repeat(163, (j) => 'L' + j * 4 + ' ' + ridge(j * 4)).join(' ') +
                ' V430Z'
              }
            />
            {i > 1 &&
              repeat(160, (j) => {
                const x = j * 4,
                  height =
                    (0.1 + random(j * 8 + i)) *
                    (10 + Math.pow(Math.abs(x - 320) / 320, 3) * i * 25);
                return (
                  <path
                    key={j}
                    transform={
                      'translate(' + x + ' ' + (ridge(x) + 7) + ') scale(' + height / 100 + ')'
                    }
                    d="M0 -100L-9 -62L-4 -65L-16 -34L-9 -38L-22 0H22L9 -38L16 -34L4 -65L9 -62Z"
                  />
                );
              })}
          </g>
        );
      })}
      <path
        d="M240 92q10 0 14 7q2 -9 14 -12M290 67q6 0 10 5q3 -6 9 -7M285 115q5 0 8 4q2 -5 9 -6"
        fill="none"
        stroke={night ? 'white' : '#173c34'}
        strokeWidth="3"
      />
    </>
  );
}

function Planet({ id }) {
  return (
    <>
      <defs>
        <radialGradient id={id} cx=".27" cy=".14" r=".85">
          <stop stopColor="#fff" />
          <stop offset=".24" stopColor="#ccbaff" />
          <stop offset=".55" stopColor="#8660f7" />
          <stop offset=".88" stopColor="#211646" />
          <stop offset="1" stopColor="#100c24" />
        </radialGradient>
      </defs>
      {repeat(105, (i) => (
        <circle
          key={i}
          cx={random(i) * 640}
          cy={random(i + 12) * 420}
          r={random(i + 3) * 2}
          fill="white"
        />
      ))}
      <g transform="rotate(-23 320 210)">
        {repeat(8, (i) => (
          <ellipse
            key={i}
            cx="320"
            cy="210"
            rx={200 + i * 12}
            ry={48 + i * 3}
            fill="none"
            stroke="#ae8aff"
            strokeWidth="2"
          />
        ))}
        <circle cx="320" cy="210" r="144" fill={'url(#' + id + ')'} />
        {repeat(8, (i) => (
          <path
            key={i}
            d={
              'M' +
              (120 - i * 12) +
              ' 210a' +
              (200 + i * 12) +
              ' ' +
              (48 + i * 3) +
              ' 0 0 0 ' +
              (400 + i * 24) +
              ' 0'
            }
            stroke="#ded2ff"
            strokeWidth={i === 3 ? 8 : 2}
            fill="none"
          />
        ))}
      </g>
    </>
  );
}

function Bouquet() {
  return (
    <>
      {[
        [160, 140, '#f76333'],
        [485, 120, '#b6a0ff'],
        [327, 240, '#ff83b7'],
      ].map(([x, y, color], index) => (
        <g key={x}>
          <path
            d={'M320 470 Q' + x + ' 320 ' + x + ' ' + y}
            stroke="#37784f"
            strokeWidth="12"
            fill="none"
          />
          <g transform={'translate(' + x + ' ' + y + ') rotate(' + index * 13 + ')'}>
            {repeat(9, (i) => (
              <ellipse
                key={i}
                cy="-74"
                rx="33"
                ry="72"
                fill={color}
                transform={'rotate(' + 40 * i + ')'}
              />
            ))}
            <circle r="47" fill="#432333" />
            <circle r="31" fill="#ffdf65" />
          </g>
        </g>
      ))}
    </>
  );
}

export function Art({ index }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      className="art"
      viewBox="0 0 640 420"
      preserveAspectRatio={[1, 2, 3, 8, 10].includes(index) ? 'xMidYMid meet' : 'xMidYMid slice'}
    >
      {index === 0 || index === 7 ? (
        <Landscape night={index === 7} />
      ) : index === 1 ? (
        <Planet id={id} />
      ) : index === 3 ? (
        <Bouquet />
      ) : index === 2 ? (
        <g transform="rotate(-28 320 210)">
          {repeat(14, (i) => (
            <ellipse
              key={i}
              cx={295 + i * 4}
              cy={50 + i * 24}
              rx={180 + 55 * Math.sin(i * 0.45)}
              ry="52"
              fill="var(--a)"
              stroke="var(--paper)"
              strokeWidth="4"
            />
          ))}
        </g>
      ) : index === 5 ? (
        <>
          {repeat(50, (i) => (
            <path
              key={i}
              d={
                'M-20 ' +
                i * 9 +
                ' C220 ' +
                (480 - i * 3) +
                ' 330 ' +
                (i * 11 - 280) +
                ' 660 ' +
                i * 11
              }
              stroke="var(--a)"
              strokeWidth="3"
              fill="none"
            />
          ))}
        </>
      ) : index === 6 ? (
        <>
          {repeat(15, (i) => (
            <path
              key={i}
              d={
                'M' + (i * 46 - 90) + ' 420v-' + (200 + i * 14) + 'l56 -24v' + (224 + i * 14) + 'Z'
              }
              fill="var(--ink)"
              stroke="white"
              strokeWidth="5"
            />
          ))}
        </>
      ) : index === 8 ? (
        <g transform="translate(320 210)">
          {repeat(32, (i) => (
            <rect
              key={i}
              x="-145"
              y="-145"
              width="290"
              height="290"
              rx="52"
              transform={'rotate(' + i * 3 + ') scale(' + (1 - i * 0.022) + ')'}
              fill="none"
              stroke="var(--a)"
              strokeWidth="4"
            />
          ))}
        </g>
      ) : index === 10 ? (
        <g transform="translate(320 210) rotate(13)">
          {repeat(16, (i) => (
            <ellipse
              key={i}
              cy="-120"
              rx="49"
              ry="85"
              fill="var(--a)"
              transform={'rotate(' + i * 22.5 + ')'}
            />
          ))}
          <g fill="#17240c">
            <ellipse cx="-44" cy="-35" rx="16" ry="39" />
            <ellipse cx="44" cy="-35" rx="16" ry="39" />
          </g>
          <path
            d="M-86 29Q0 150 86 29"
            fill="none"
            stroke="#17240c"
            strokeWidth="14"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <>
          {repeat(60, (i) => (
            <path
              key={i}
              d={
                'M-10 ' +
                (290 + i * 3) +
                ' C210 ' +
                (-430 + i * 15) +
                ' 410 ' +
                (810 - i * 7) +
                ' 650 ' +
                (20 + i * 7)
              }
              stroke="var(--a)"
              strokeWidth="3.5"
              fill="none"
            />
          ))}
        </>
      )}
    </svg>
  );
}
