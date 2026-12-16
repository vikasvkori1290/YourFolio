export const EASE_OUT = [0.22, 1, 0.36, 1];
export const SPRING_LAYOUT = { type: 'spring', stiffness: 380, damping: 31 };
export const SPRING_PRESS = { type: 'spring', stiffness: 530, damping: 30 };
export const SPRING_MOUSE = { stiffness: 250, damping: 24 };
export const cn = (...classes) => classes.filter(Boolean).join(' ');
export function useHoverCapable() {
  return (
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}
