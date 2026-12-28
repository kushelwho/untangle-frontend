import { useEffect, useRef } from 'react';

const WIDTH = 640;
const HEIGHT = 400;
const SAMPLES = 260;
const DURATION = 2200;

const PAYMENTS = [
  { label: 'Meera pays Kabir', amount: '₹2,450', color: '#1b1842', turns: 4, phase: 3.1, tilt: 0.3 },
  { label: 'Zoya pays Kabir', amount: '₹1,180', color: '#d4351c', turns: 3.6, phase: 4.6, tilt: 1.4 },
  { label: 'Arjun pays Nisha', amount: '₹960', color: '#ffffff', turns: 3.8, phase: 2.2, tilt: 2.3 },
];

const smoothstep = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const mix = (from, to, t) => from + (to - from) * t;

/**
 * A thread comes in from the left, winds around the knot, then leaves along its
 * own lane. At progress 0 it is all knot; at 1 the straight end is pulled clear.
 */
function threadPath({ turns, phase, tilt }, lane, progress) {
  const laneY = 105 + lane * 95;
  const knotX = mix(320, 185, progress);
  const width = mix(250, 142, progress);
  const height = mix(120, 88, progress);
  const leaves = mix(1.05, 0.68, progress);
  let d = '';

  for (let i = 0; i <= SAMPLES; i += 1) {
    const u = i / SAMPLES;
    // An ellipse whose axis slowly turns, the way yarn is wound
    const angle = phase + u * Math.PI * 2 * turns;
    const axis = tilt + u * Math.PI * 0.9;
    const along = Math.cos(angle) * width;
    const across = Math.sin(angle) * height;
    let x = knotX + along * Math.cos(axis) - across * Math.sin(axis);
    let y = 200 + along * Math.sin(axis) + across * Math.cos(axis);

    const enter = 1 - smoothstep(0, 0.14, u);
    x = mix(x, -30 + u * 500, enter);
    y = mix(y, 290 - lane * 90, enter);

    const exit = smoothstep(leaves, leaves + 0.16, u);
    x = mix(x, mix(280, WIDTH + 20, (u - 0.68) / 0.32), exit);
    y = mix(y, laneY, exit);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export default function Threads() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const svg = ref.current;
    let frame;
    let start;

    function draw(now) {
      start ??= now;
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - (1 - t) ** 3;
      svg.querySelectorAll('[data-lane]').forEach((path) => {
        const lane = Number(path.dataset.lane);
        path.setAttribute('d', threadPath(PAYMENTS[lane], lane, eased));
      });
      if (t < 1) frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg
      ref={ref} className="threads" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img"
      aria-label="A knot of threads pulled out into three straight lines, one for each payment"
    >
      {PAYMENTS.map((payment, lane) => (
        <g key={payment.label} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path data-lane={lane} d={threadPath(payment, lane, 1)} stroke="#ffb82e" strokeWidth="15" />
          <path data-lane={lane} d={threadPath(payment, lane, 1)} stroke={payment.color} strokeWidth="7" />
        </g>
      ))}
      {PAYMENTS.map((payment, lane) => (
        <text key={payment.label} className="threads-label" x={WIDTH - 24} y={105 + lane * 95 - 16} textAnchor="end">
          {payment.label} <tspan className="threads-amount">{payment.amount}</tspan>
        </text>
      ))}
    </svg>
  );
}
