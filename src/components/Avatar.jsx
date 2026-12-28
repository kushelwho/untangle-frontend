import { initial, threadColor } from '../lib/people';
import { plural } from '../lib/format';

export default function Avatar({ name, color, size }) {
  return (
    <span className={`avatar ${size === 'sm' ? 'avatar-sm' : ''}`} style={{ '--thread': color }} aria-hidden="true">
      {initial(name)}
    </span>
  );
}

const STACK_LIMIT = 5;

export function AvatarStack({ members }) {
  const hidden = members.length - STACK_LIMIT;
  return (
    <span className="avatar-stack" role="img" aria-label={plural(members.length, 'member')}>
      {members.slice(0, STACK_LIMIT).map((member, index) => (
        <Avatar key={member.id} name={member.name} color={threadColor(index)} />
      ))}
      {hidden > 0 && <span className="avatar avatar-more" aria-hidden="true">+{hidden}</span>}
    </span>
  );
}
