// Adapted from https://beui.dev/r/bouncy-accordion.json (MIT, see frontend/BEUI-LICENSE.txt)

import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { EASE_OUT } from './motion.js';
import { cn } from './motion.js';
const ROW_TRANSITION = {
  type: 'spring',
  duration: 0.55,
  bounce: 0.38,
};
const CONTENT_OPEN_TRANSITION = {
  type: 'spring',
  duration: 0.58,
  bounce: 0.32,
};
const CLOSE_TRANSITION = {
  type: 'spring',
  duration: 0.55,
  bounce: 0.38,
};
const DESCRIPTION_TRANSITION = {
  duration: 0.18,
  ease: EASE_OUT,
};
const CHEVRON_TRANSITION = {
  type: 'spring',
  duration: 0.42,
  bounce: 0.28,
};
function useControllableAccordionValue({ value, defaultValue, onValueChange }) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? null);
  const isControlled = value !== void 0;
  const currentValue = isControlled ? value : internalValue;
  const setValue = useCallback(
    (next) => {
      if (!isControlled) {
        setInternalValue(next);
      }
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );
  return [currentValue, setValue];
}
function BouncyAccordionRow({
  item,
  open,
  startsGroup,
  endsGroup,
  separatedFromPrevious,
  contentId,
  triggerId,
  reduce,
  closing,
  classNames,
  onToggle,
}) {
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(0);
  useLayoutEffect(() => {
    const node = contentRef.current;
    if (!node) return;
    const updateHeight = () => {
      setContentHeight(node.offsetHeight);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, []);
  const rowTransition = reduce ? { duration: 0 } : closing ? CLOSE_TRANSITION : ROW_TRANSITION;
  const contentTransition = reduce
    ? { duration: 0 }
    : open
      ? CONTENT_OPEN_TRANSITION
      : CLOSE_TRANSITION;
  return (
    <motion.div
      layout="position"
      initial={false}
      style={{ marginTop: separatedFromPrevious ? 12 : 0 }}
      transition={rowTransition}
    >
      <motion.div
        layout={!reduce}
        data-state={open ? 'open' : 'closed'}
        initial={false}
        animate={{
          borderTopLeftRadius: startsGroup ? 28 : 0,
          borderTopRightRadius: startsGroup ? 28 : 0,
          borderBottomLeftRadius: endsGroup ? 28 : 0,
          borderBottomRightRadius: endsGroup ? 28 : 0,
        }}
        transition={reduce ? { duration: 0 } : { ...ROW_TRANSITION, layout: contentTransition }}
        className={cn(
          'overflow-hidden bg-white border border-[#dce4db]',
          item.disabled && 'opacity-50',
          classNames?.item,
        )}
      >
        <motion.button
          layout={!reduce}
          transition={reduce ? { duration: 0 } : { layout: contentTransition }}
          id={triggerId}
          type="button"
          disabled={item.disabled}
          aria-expanded={open}
          aria-controls={contentId}
          onClick={onToggle}
          className={cn(
            'flex min-h-[54px] w-full items-center gap-4 px-5 text-left outline-none transition-colors',
            // An outline rather than a fill: the theme's muted colour is the
            // card colour, so a muted fill would not show on the card. Its
            // radius is the card's 16px less the 2px inset, so it stays
            // concentric with the card corners.
            'rounded-[14px] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-muted-foreground',
            'disabled:pointer-events-none',
            classNames?.trigger,
          )}
        >
          {item.icon ? (
            <span
              className={cn(
                'grid h-7 w-7 shrink-0 place-items-center text-[#52685e]',
                classNames?.icon,
              )}
            >
              {item.icon}
            </span>
          ) : null}
          <span
            className={cn(
              'min-w-0 flex-1 text-base font-medium text-foreground',
              classNames?.title,
            )}
          >
            {item.title}
          </span>
          <motion.span
            aria-hidden
            animate={{ rotate: open ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : CHEVRON_TRANSITION}
            className={cn(
              'grid h-6 w-6 shrink-0 place-items-center text-[#52685e]',
              classNames?.chevron,
            )}
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </motion.button>

        <motion.section
          layout={!reduce}
          id={contentId}
          aria-labelledby={triggerId}
          aria-hidden={!open}
          inert={!open}
          initial={false}
          style={{
            height: item.description ? (open ? contentHeight || 'auto' : 1) : 0,
            originY: 0,
          }}
          transition={contentTransition}
          className={cn('overflow-hidden', classNames?.content)}
        >
          <motion.div
            ref={contentRef}
            layout={!reduce}
            animate={{
              opacity: open ? 1 : 0,
            }}
            transition={
              reduce ? { duration: 0 } : { ...DESCRIPTION_TRANSITION, layout: contentTransition }
            }
            className="px-5 pb-5"
          >
            <div className={cn('text-sm leading-6 text-[#52685e]', classNames?.description)}>
              {item.description}
            </div>
          </motion.div>
        </motion.section>
      </motion.div>
    </motion.div>
  );
}
function BouncyAccordion({
  items,
  value,
  defaultValue = null,
  onValueChange,
  collapsible = true,
  className,
  classNames,
}) {
  const reduce = useReducedMotion();
  const baseId = useId();
  const [activeValue, setActiveValue] = useControllableAccordionValue({
    value,
    defaultValue,
    onValueChange,
  });
  const activeIndex = items.findIndex((item) => item.id === activeValue);
  const [previousValue, setPreviousValue] = useState(activeValue);
  const [closedValue, setClosedValue] = useState(null);
  if (previousValue !== activeValue) {
    setPreviousValue(activeValue);
    setClosedValue(previousValue);
  }
  const closedIndex = items.findIndex((item) => item.id === closedValue);
  const toggleItem = useCallback(
    (id) => {
      if (activeValue === id) {
        if (collapsible) {
          setActiveValue(null);
        }
        return;
      }
      setActiveValue(id);
    },
    [activeValue, collapsible, setActiveValue],
  );
  return (
    <div className={cn('w-full', className, classNames?.root)}>
      {items.map((item, index) => {
        const open = activeValue === item.id;
        const previousIsOpen = activeIndex === index - 1;
        const nextIsOpen = activeIndex === index + 1;
        const startsGroup = open || index === 0 || previousIsOpen;
        const endsGroup = open || index === items.length - 1 || nextIsOpen;
        const separatedFromPrevious = index > 0 && (open || previousIsOpen);
        const contentId = `${baseId}-${item.id}-content`;
        const triggerId = `${baseId}-${item.id}-trigger`;
        return (
          <BouncyAccordionRow
            key={item.id}
            item={item}
            open={open}
            startsGroup={startsGroup}
            endsGroup={endsGroup}
            separatedFromPrevious={separatedFromPrevious}
            contentId={contentId}
            triggerId={triggerId}
            reduce={reduce}
            closing={closedIndex !== -1 && index >= closedIndex}
            classNames={classNames}
            onToggle={() => toggleItem(item.id)}
          />
        );
      })}
    </div>
  );
}
export { BouncyAccordion };
