import { useState } from 'react';
import DebtMap from './DebtMap';
import { formatAmount, plural } from '../lib/format';

function fromPlan(plan) {
  return plan.transactions.map((tx) => ({
    key: `${tx.fromUserId}-${tx.toUserId}`,
    fromId: tx.fromUserId, fromName: tx.fromUserName,
    toId: tx.toUserId, toName: tx.toUserName,
    amount: tx.amount,
  }));
}

/** Debts between people who still have a net balance; closed loops cancel out and are left out. */
function fromPairwise({ memberBalances = [], pairwiseBalances = [] }) {
  const settled = new Set(
    memberBalances.filter((m) => Math.abs(Number(m.netBalance)) < 0.01).map((m) => m.userId),
  );
  return pairwiseBalances
    .filter((pw) => !settled.has(pw.borrowerId) && !settled.has(pw.payerId))
    .map((pw) => ({
      key: `${pw.borrowerId}-${pw.payerId}`,
      fromId: pw.borrowerId, fromName: pw.borrowerName,
      toId: pw.payerId, toName: pw.payerName,
      amount: pw.amount,
    }));
}

export default function SettlementPlan({ plan, balanceData, people, hasExpenses, onRetry, onRecord, onAddMember }) {
  const [view, setView] = useState('untangled');
  const [activeKey, setActiveKey] = useState(null);

  if (!plan) {
    return (
      <section className="panel empty">
        <h2>The settlement plan didn’t load</h2>
        <p>Your expenses are safe. Try loading the plan again.</p>
        <button className="btn btn-outline" onClick={onRetry}>Try again</button>
      </section>
    );
  }

  const payments = fromPlan(plan);

  if (payments.length === 0 && people.list.length < 2) {
    return (
      <section className="panel empty">
        <h2>Add the people you’re splitting with</h2>
        <p>Expenses are shared between everyone in the group, so add them before the first one.</p>
        <button className="btn btn-primary" onClick={onAddMember}>Add member</button>
      </section>
    );
  }

  if (payments.length === 0) {
    return (
      <section className="panel empty">
        <h2>{hasExpenses ? 'Everyone is settled up' : 'Nothing to settle yet'}</h2>
        <p>
          {hasExpenses
            ? 'No one in this group owes anyone. New expenses will show up here as payments to make.'
            : 'Add the first expense and you’ll see who should pay whom.'}
        </p>
      </section>
    );
  }

  const logged = balanceData ? fromPairwise(balanceData) : [];
  const canCompare = logged.length > payments.length;
  const tangled = canCompare && view === 'logged';
  const debts = tangled ? logged : payments;

  function show(nextView) {
    setActiveKey(null);
    setView(nextView);
  }

  return (
    <section className="panel plan">
      <div className="plan-head">
        <div>
          <h2>{plural(payments.length, 'payment')} {payments.length === 1 ? 'settles' : 'settle'} everything</h2>
          {canCompare && <p className="muted">Untangled from {logged.length} separate debts.</p>}
        </div>
        {canCompare && (
          <div className="segmented" role="group" aria-label="Which debts to show">
            <button type="button" aria-pressed={!tangled} onClick={() => show('untangled')}>Untangled</button>
            <button type="button" aria-pressed={tangled} onClick={() => show('logged')}>As logged</button>
          </div>
        )}
      </div>

      <DebtMap people={people} debts={debts} tangled={tangled} activeKey={activeKey} />

      <ul className={`debt-rows ${debts.length > 6 ? 'is-long' : ''}`}>
        {debts.map((debt) => {
          const you = people.isYou(debt.fromId);
          const verb = tangled ? (you ? 'owe' : 'owes') : (you ? 'pay' : 'pays');
          return (
            <li
              key={debt.key}
              style={{ '--thread': people.color(debt.fromId) }}
              onMouseEnter={() => setActiveKey(debt.key)}
              onMouseLeave={() => setActiveKey(null)}
            >
              <span className="thread-swatch" />
              <span className="who">
                <strong>{people.name(debt.fromId, debt.fromName)}</strong> {verb}{' '}
                <strong>{people.object(debt.toId, debt.toName)}</strong>
              </span>
              <span className="amount">{formatAmount(debt.amount)}</span>
              {!tangled && (
                <button
                  className="btn btn-outline btn-small"
                  onClick={() => onRecord({ payerId: debt.fromId, recipientId: debt.toId, amount: Number(debt.amount).toFixed(2) })}
                  aria-label={`Record payment from ${people.fullName(debt.fromId)} to ${people.fullName(debt.toId)}`}
                >
                  Record
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
