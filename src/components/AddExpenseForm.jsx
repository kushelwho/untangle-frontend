import { useState } from 'react';
import { useApi } from '../api/ApiContext';
import { formatAmount, plural, toHundredths } from '../lib/format';
import Avatar from './Avatar';
import Field, { AmountInput, FormError, SubmitButton } from './Field';
import MemberSelect from './MemberSelect';

const SPLIT_TYPES = [
  { value: 'EQUAL', label: 'Equally' },
  { value: 'EXACT', label: 'By amount' },
  { value: 'PERCENTAGE', label: 'By percent' },
];

export default function AddExpenseForm({ groupId, people, onCreated }) {
  const { expenses } = useApi();
  const [form, setForm] = useState({
    payerId: people.list.find((person) => people.isYou(person.id))?.id || '',
    amount: '',
    description: '',
    splitType: 'EQUAL',
  });
  const [splits, setSplits] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const byPercent = form.splitType === 'PERCENTAGE';
  const splitTarget = byPercent ? 10000 : toHundredths(form.amount);
  const assigned = people.list.reduce((sum, person) => sum + toHundredths(splits[person.id]), 0);
  const left = splitTarget - assigned;
  const balanced = form.splitType === 'EQUAL' || left === 0;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const body = {
        payerId: form.payerId,
        amount: parseFloat(form.amount),
        description: form.description,
        splitType: form.splitType,
      };

      if (form.splitType !== 'EQUAL') {
        const key = byPercent ? 'percentage' : 'amount';
        body.splits = people.list.map((person) => ({ userId: person.id, [key]: parseFloat(splits[person.id] || 0) }));
      }

      await expenses.create(groupId, body);
      onCreated(form);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <Field label="Amount">
        {(id) => <AmountInput id={id} large name="amount" min="0.01" value={form.amount} onChange={handleChange} required data-autofocus />}
      </Field>

      <Field label="What was it for?">
        {(id) => (
          <input id={id} className="input" name="description" placeholder="Dinner, cab, groceries" value={form.description} onChange={handleChange} required />
        )}
      </Field>

      <Field label="Who paid?">
        {(id) => <MemberSelect id={id} people={people} name="payerId" placeholder="Choose a member" value={form.payerId} onChange={handleChange} />}
      </Field>

      <div className="field">
        <span className="field-label">Split</span>
        <div className="segmented" role="group" aria-label="How to split">
          {SPLIT_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              aria-pressed={form.splitType === type.value}
              onClick={() => { setForm({ ...form, splitType: type.value }); setSplits({}); }}
            >
              {type.label}
            </button>
          ))}
        </div>
        {form.splitType === 'EQUAL' && (
          <p className="field-hint">
            {toHundredths(form.amount) > 0
              ? `About ${formatAmount(form.amount / people.list.length)} each, between ${plural(people.list.length, 'member')}.`
              : `Shared between ${plural(people.list.length, 'member')}.`}
          </p>
        )}
      </div>

      {form.splitType !== 'EQUAL' && (
        <div className="shares">
          {people.list.map((person) => (
            <div className="share-row" key={person.id}>
              <Avatar size="sm" name={person.name} color={person.color} />
              <label htmlFor={`share-${person.id}`}>{people.name(person.id)}</label>
              <AmountInput
                id={`share-${person.id}`}
                unit={byPercent ? '%' : '₹'}
                min="0"
                value={splits[person.id] || ''}
                onChange={(e) => setSplits({ ...splits, [person.id]: e.target.value })}
              />
            </div>
          ))}
          <p className={`shares-left ${left === 0 ? 'is-in' : left < 0 ? 'is-out' : ''}`} role="status">
            <span>{left === 0 ? 'Fully split' : left > 0 ? 'Left to split' : 'Over by'}</span>
            {left !== 0 && <span className="amount">{byPercent ? `${Math.abs(left) / 100}%` : formatAmount(left / 100)}</span>}
          </p>
        </div>
      )}

      <FormError>{error}</FormError>
      <SubmitButton busy={loading} busyLabel="Adding…" disabled={!balanced}>Add expense</SubmitButton>
    </form>
  );
}
