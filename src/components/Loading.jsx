export default function Loading({ label }) {
  const thread = 'M4 40h28c44 0 52-34 28-34s-16 34 28 34h28';
  return (
    <div className="loading" role="status">
      <svg width="120" height="46" viewBox="0 0 120 46" fill="none" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
        <path className="track" d={thread} />
        <path d={thread} pathLength="100" />
      </svg>
      {label}
    </div>
  );
}
