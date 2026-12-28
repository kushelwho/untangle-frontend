import { useState } from 'react';
import { useApi } from '../api/ApiContext';
import { formatAmount, plural } from '../lib/format';
import Avatar from './Avatar';
import Icon from './Icon';
import Modal from './Modal';
import { FormError } from './Field';

const SPLIT_LABELS = {
  EQUAL: 'split equally',
  EXACT: 'split by amount',
  PERCENTAGE: 'split by percentage',
};

function yourShare(expense, people) {
  const split = expense.splits?.find((s) => people.isYou(s.userId));
  if (!split) return null;
  return Number(split.amountOwed) ? `your share ${formatAmount(split.amountOwed)}` : 'not your share';
}

export default function ExpenseList({ expenses, groupId, people, onAdd, onDeleted }) {
  const [deleting, setDeleting] = useState(null);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Expenses</h2>
        {expenses.length > 0 && <span className="muted">{plural(expenses.length, 'expense')}</span>}
      </div>

      {expenses.length === 0 && (
        <div className="empty">
          <p>No expenses yet. Add what someone paid for and it gets split between the group.</p>
          <button className="btn btn-outline" onClick={onAdd}><Icon name="plus" />Add expense</button>
        </div>
      )}

      {expenses.map((expense) => (
        <details className="expense" key={expense.id}>
          <summary>
            <Avatar name={people.fullName(expense.payerId)} color={people.color(expense.payerId)} />
            <div>
              <p className="expense-line expense-title">
                <span>{expense.description}</span>
                <span className="amount">{formatAmount(expense.amount)}</span>
              </p>
              <p className="expense-line expense-meta">
                <span>
                  {people.name(expense.payerId)} paid
                  {SPLIT_LABELS[expense.splitType] && <span className="expense-split">, {SPLIT_LABELS[expense.splitType]}</span>}
                </span>
                <span className="expense-share">{yourShare(expense, people)}</span>
              </p>
            </div>
            <Icon name="down" />
          </summary>
          <div className="expense-detail">
            <ul>
              {expense.splits?.filter((split) => Number(split.amountOwed)).map((split) => (
                <li key={split.id || split.userId}>
                  <span>{people.name(split.userId)}{split.percentage != null && <span className="muted"> ({Number(split.percentage)}%)</span>}</span>
                  <span className="amount">{formatAmount(split.amountOwed)}</span>
                </li>
              ))}
            </ul>
            <button className="text-btn text-btn-danger" onClick={() => setDeleting(expense)}>Delete expense</button>
          </div>
        </details>
      ))}

      {deleting && (
        <DeleteExpense
          expense={deleting}
          groupId={groupId}
          onClose={() => setDeleting(null)}
          onDeleted={() => { setDeleting(null); onDeleted(deleting); }}
        />
      )}
    </section>
  );
}

function DeleteExpense({ expense, groupId, onClose, onDeleted }) {
  const { expenses: expensesApi } = useApi();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    setBusy(true);
    setError('');
    try {
      await expensesApi.delete(groupId, expense.id);
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Delete this expense?" onClose={onClose}>
      <div className="form">
        <p>
          <strong>{expense.description}</strong> ({formatAmount(expense.amount)}) will be removed and everyone’s
          balance recalculated.
        </p>
        <FormError>{error}</FormError>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose} data-autofocus>Keep it</button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={busy}>{busy ? 'Deleting…' : 'Delete expense'}</button>
        </div>
      </div>
    </Modal>
  );
}
