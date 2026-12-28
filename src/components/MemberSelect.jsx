import Icon from './Icon';

export default function MemberSelect({ people, exclude, placeholder, ...props }) {
  return (
    <span className="select">
      <select className="input" required {...props}>
        <option value="" disabled>{placeholder}</option>
        {people.list.filter((person) => person.id !== exclude).map((person) => (
          <option key={person.id} value={person.id}>
            {person.name}{people.isYou(person.id) ? ' (you)' : ''}
          </option>
        ))}
      </select>
      <Icon name="down" />
    </span>
  );
}
