import { useState } from 'react';
import { useApi } from '../api/ApiContext';
import Field, { AmountInput, FormError, SubmitButton } from './Field';
import MemberSelect from './MemberSelect';

export default function SettleUpForm({ groupId, people, initialValues, onSettled }) {
  const { settlements } = useApi();
  const [form, setForm] = useState({ payerId: '', recipientId: '', amount: '', ...initialValues });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    const next = { ...form, [e.target.name]: e.target.value };
    if (next.payerId === next.recipientId) next.recipientId = '';
    setForm(next);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const body = {
        payerId: form.payerId,
        recipientId: form.recipientId,
        amount: parseFloat(form.amount),
      };

      // Always send an idempotency key to prevent double-submissions
      const result = await settlements.settleUp(groupId, body, crypto.randomUUID());
      onSettled(result);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <p className="muted">Log a payment that has already been made. Untangle doesn’t move any money.</p>

      <Field label="Who paid?">
        {(id) => (
          <MemberSelect id={id} people={people} name="payerId" placeholder="Choose a member" value={form.payerId} onChange={handleChange} data-autofocus />
        )}
      </Field>

      <Field label="Who received it?">
        {(id) => (
          <MemberSelect id={id} people={people} exclude={form.payerId} name="recipientId" placeholder="Choose a member" value={form.recipientId} onChange={handleChange} />
        )}
      </Field>

      <Field label="Amount">
        {(id) => <AmountInput id={id} large name="amount" min="0.01" value={form.amount} onChange={handleChange} required />}
      </Field>

      <FormError>{error}</FormError>
      <SubmitButton busy={loading} busyLabel="Recording…">Record payment</SubmitButton>
    </form>
  );
}
