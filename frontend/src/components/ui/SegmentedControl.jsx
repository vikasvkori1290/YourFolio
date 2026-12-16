import { motion, LayoutGroup } from 'motion/react';
import { useId } from 'react';
import { SPRING_LAYOUT } from './motion.js';
export function SegmentedControl({ options, value, onChange, label }) {
  const id = useId();
  return (
    <LayoutGroup id={id}>
      <div className="tabs" role="group" aria-label={label}>
        {options.map((option, index) => (
          <button
            type="button"
            key={option}
            aria-pressed={index === value}
            onClick={() => onChange(index)}
          >
            {index === value && (
              <motion.span
                layoutId="selection"
                className="absolute inset-0 rounded-lg bg-white shadow-sm"
                transition={SPRING_LAYOUT}
              />
            )}
            <span className="relative">{option}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}
