import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../api/ApiContext';
import { useAuth } from '../context/AuthContext';
import AddExpenseForm from '../components/AddExpenseForm';
import Avatar from '../components/Avatar';
import BalancePanel from '../components/BalancePanel';
import ExpenseList from '../components/ExpenseList';
import Field, { FormError, SubmitButton } from '../components/Field';
import Icon from '../components/Icon';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import SettlementHistory from '../components/SettlementHistory';
import SettlementPlan from '../components/SettlementPlan';
import SettleUpForm from '../components/SettleUpForm';
import Toast from '../components/Toast';
import { TONES, direction, formatAmount } from '../lib/format';
import { createPeople } from '../lib/people';

export default function GroupDetail() {
  const { groupId } = useParams();
  const { user } = useAuth();
  return <GroupView groupId={groupId} currentUserId={user?.id} />;
}

/** Everything on a group's page. The demo renders it too, over sample data. */
export function GroupView({ groupId, currentUserId, demo = false, notice }) {
  const { groups, expenses: expensesApi, balances, settlements } = useApi();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  // { name: 'expense' | 'member' | 'settle', values?: prefilled settlement }
  const [modal, setModal] = useState(null);

  const load = useCallback(async () => {
    try {
      const [group, expenses, balanceData, plan, history] = await Promise.all([
        groups.get(groupId),
        expensesApi.list(groupId),
        balances.group(groupId).catch(() => null),
        settlements.plan(groupId).catch(() => null),
        settlements.history(groupId).catch(() => null),
      ]);
      setData({ group, expenses: expenses || [], balanceData, plan, history });
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [groupId, groups, expensesApi, balances, settlements]);

  useEffect(() => { load(); }, [load]);

  const people = useMemo(() => createPeople(data?.group.members || [], currentUserId), [data, currentUserId]);
  const clearToast = useCallback(() => setToast(''), []);
  const closeModal = () => setModal(null);

  function finish(message) {
    setModal(null);
    setToast(message);
    load();
  }

  if (!data && !error) return <Loading label="Loading group" />;

  if (!data) {
    return (
      <main className="page">
        <div className="panel empty">
          <h1>This group didn’t open</h1>
          <p>{error}</p>
          <Link className="btn btn-primary" to="/dashboard">Go to your groups</Link>
        </div>
      </main>
    );
  }

  const { group, expenses, balanceData, plan, history } = data;
  const mine = balanceData?.memberBalances?.find((balance) => people.isYou(balance.userId));

  async function copyId() {
    try {
      await navigator.clipboard.writeText(groupId);
      setToast('Group ID copied');
    } catch {
      setToast(`Group ID: ${groupId}`);
    }
  }

  return (
    <main className="page">
      {notice || <Link className="text-btn" to="/dashboard"><Icon name="back" size={18} />Your groups</Link>}

      <div className="group-top">
        <div>
          <h1>{group.name}</h1>
          {mine && <Standing net={mine.netBalance} />}
        </div>
        <div className="actions">
          <button className="btn btn-outline" onClick={() => setModal({ name: 'settle' })}><Icon name="settle" />Record payment</button>
          <button className="btn btn-primary" onClick={() => setModal({ name: 'expense' })}><Icon name="plus" />Add expense</button>
        </div>
      </div>

      <div className="members">
        {people.list.map((person) => (
          <span className="member" key={person.id}>
            <Avatar size="sm" name={person.name} color={person.color} />{people.name(person.id)}
          </span>
        ))}
        <button className="text-btn" onClick={() => setModal({ name: 'member' })}><Icon name="addPerson" />Add member</button>
        {!demo && <button className="text-btn" onClick={copyId}><Icon name="copy" size={18} />Copy group ID</button>}
      </div>

      <FormError>{error && `The latest changes didn’t load: ${error}`}</FormError>

      <SettlementPlan
        plan={plan}
        balanceData={balanceData}
        people={people}
        hasExpenses={expenses.length > 0}
        onRetry={load}
        onRecord={(values) => setModal({ name: 'settle', values })}
        onAddMember={() => setModal({ name: 'member' })}
      />

      <div className="group-grid">
        <ExpenseList
          expenses={expenses}
          groupId={groupId}
          people={people}
          onAdd={() => setModal({ name: 'expense' })}
          onDeleted={(expense) => finish(`${expense.description} deleted`)}
        />
        <div className="group-side">
          <BalancePanel balanceData={balanceData} people={people} />
          <SettlementHistory history={history} people={people} />
        </div>
      </div>

      {modal?.name === 'expense' && (
        <Modal title="Add expense" onClose={closeModal}>
          <AddExpenseForm groupId={groupId} people={people} onCreated={(form) => finish(`${form.description} added`)} />
        </Modal>
      )}
      {modal?.name === 'settle' && (
        <Modal title="Record payment" onClose={closeModal}>
          <SettleUpForm
            groupId={groupId}
            people={people}
            initialValues={modal.values}
            onSettled={(result) => finish(`${people.name(result.payerId)} paid ${people.object(result.recipientId)} ${formatAmount(result.amount)}`)}
          />
        </Modal>
      )}
      {modal?.name === 'member' && (
        <Modal title="Add member" onClose={closeModal}>
          <AddMemberForm groupId={groupId} byName={demo} onAdded={load} />
        </Modal>
      )}

      <Toast message={toast} onDone={clearToast} />
    </main>
  );
}

function Standing({ net }) {
  const way = direction(net);
  if (way === 0) return <p className="group-standing is-even">You’re settled up here</p>;
  return (
    <p className={`group-standing ${TONES[way]}`}>
      {way > 0 ? 'You get back' : 'You owe'} <span className="amount">{formatAmount(net)}</span>
    </p>
  );
}

const MEMBER_FIELD = {
  account: { label: 'Email or user ID', hint: 'They need an Untangle account first.', placeholder: 'friend@example.com' },
  name: { label: 'Name', hint: 'Any name works in the demo.', placeholder: 'Nisha' },
};

/** Real groups add people by account; the demo has no accounts, so a name is enough. */
function AddMemberForm({ groupId, byName, onAdded }) {
  const { groups } = useApi();
  const field = byName ? MEMBER_FIELD.name : MEMBER_FIELD.account;
  const [value, setValue] = useState('');
  const [added, setAdded] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setAdded('');
    setBusy(true);
    try {
      const who = value.trim();
      if (!who) throw new Error(byName ? 'Enter a name first' : 'Enter an email or user ID first');
      if (byName) await groups.addMember(groupId, { name: who });
      else await groups.addMember(groupId, who.includes('@') ? { email: who } : { userId: who, email: who });
      setAdded(who);
      setValue('');
      onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <Field label={field.label} hint={field.hint}>
        {(id) => (
          <input id={id} className="input" placeholder={field.placeholder} value={value} onChange={(e) => setValue(e.target.value)} required data-autofocus />
        )}
      </Field>
      <FormError>{error}</FormError>
      {added && <p className="notice notice-success" role="status">{added} is in the group. Add another, or close this.</p>}
      <SubmitButton busy={busy} busyLabel="Adding…">Add member</SubmitButton>
    </form>
  );
}
