export function BrandMark() {
  return (
    <svg viewBox="0 0 36 36" width="35" fill="currentColor">
      <path d="M1 4h8q10 0 10 15v4Q1 23 1 4M21 18Q21 2 35 2q0 16-14 16M7 34q0-13 14-13h9Q30 34 7 34" />
    </svg>
  );
}
export function Brand() {
  return (
    <a href="/" className="brand">
      <BrandMark />
      YourFolio
    </a>
  );
}
