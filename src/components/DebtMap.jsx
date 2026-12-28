import { initial } from '../lib/people';

const CENTER = { x: 240, y: 175 };
const RADIUS = { x: 178, y: 108 };
const NODE = 21;

function placePeople(people) {
  // Two people sit side by side; more spread around an ellipse from the top.
  const start = people.length === 2 ? Math.PI : -Math.PI / 2;
  return new Map(people.map((person, i) => {
    const angle = start + (i / people.length) * Math.PI * 2;
    return [person.id, {
      ...person,
      x: CENTER.x + RADIUS.x * Math.cos(angle),
      y: CENTER.y + RADIUS.y * Math.sin(angle),
    }];
  }));
}

/** Straight when untangled; an S-bend that crosses its neighbours when not. */
function threadBetween(a, b, index, tangled) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const bend = tangled ? (index % 2 ? -1 : 1) * Math.min(58 + (index % 3) * 22, length * 0.3) : 0;
  const normal = { x: -dy / length, y: dx / length };
  const c1 = { x: a.x + dx * 0.3 + normal.x * bend, y: a.y + dy * 0.3 + normal.y * bend };
  const c2 = { x: a.x + dx * 0.7 - normal.x * bend, y: a.y + dy * 0.7 - normal.y * bend };

  // Stop short of the receiving person and point an arrowhead at them.
  const angle = Math.atan2(b.y - c2.y, b.x - c2.x);
  const at = (distance, side = 0) => {
    const x = b.x - Math.cos(angle) * distance - Math.sin(angle) * side;
    const y = b.y - Math.sin(angle) * distance + Math.cos(angle) * side;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  return {
    line: `M${a.x} ${a.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${at(NODE + 14)}`,
    head: `M${at(NODE + 4)}L${at(NODE + 17, 8)}L${at(NODE + 17, -8)}Z`,
  };
}

const shorten = (name) => (name.length > 13 ? `${name.slice(0, 12)}…` : name);

/** Decorative twin of the list beside it, so it is hidden from screen readers. */
export default function DebtMap({ people, debts, tangled, activeKey }) {
  const placed = placePeople(people.list);

  return (
    <svg className="debt-map" viewBox="0 0 480 350" aria-hidden="true">
      <g key={tangled ? 'tangled' : 'straight'}>
        {debts.map((debt, i) => {
          const from = placed.get(debt.fromId);
          const to = placed.get(debt.toId);
          if (!from || !to) return null;
          const { line, head } = threadBetween(from, to, i, tangled);
          return (
            <g key={debt.key} className={`edge-group ${activeKey && activeKey !== debt.key ? 'is-dim' : ''}`}>
              <path className="edge" pathLength="1" d={line} style={{ stroke: from.color, animationDelay: `${i * 50}ms` }} />
              <path d={head} style={{ fill: from.color }} />
            </g>
          );
        })}
      </g>
      {[...placed.values()].map((person) => (
        <g key={person.id}>
          <circle cx={person.x} cy={person.y} r={NODE} style={{ fill: person.color }} />
          <text className="node-initial" x={person.x} y={person.y + 6} textAnchor="middle">{initial(person.name)}</text>
          <text className="node-name" x={person.x} y={person.y + (person.y < CENTER.y - 1 ? -NODE - 9 : NODE + 19)} textAnchor="middle">
            {shorten(people.name(person.id))}
          </text>
        </g>
      ))}
    </svg>
  );
}
