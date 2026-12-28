const PATHS = {
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  back: 'M19 12H5M11 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  addPerson: 'M10 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3.5 20c0-3.6 2.9-6 6.5-6 1.4 0 2.7.4 3.8 1M18 14v6M15 17h6',
  settle: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function LogoMark({ size = 32 }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#ffb82e" />
      <path d="M4 21h6c9 0 11-13 6-13s-3 13 6 13h6" fill="none" stroke="#1b1842" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
