import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { groups, balances } from '../api/client';
import { AvatarStack } from '../components/Avatar';
import Field, { FormError, SubmitButton } from '../components/Field';
import Icon from '../components/Icon';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import { TONES, direction, formatAmount } from '../lib/format';

const STANDING = {
  1: 'Overall, you’re owed',
  0: 'Overall, you’re settled up',
  [-1]: 'Overall, you owe',
};

export default function Dashboard() {
  const [myGroups, setMyGroups] = useState([]);
  const [myBalance, setMyBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [openModal, setOpenModal] = useState(null);

  const loadData = useCallback(async () => {
    setLoadError('');
    try {
      // User balances list every group the user belongs to; fetch each for its members
      const balance = await balances.me();
      const details = await Promise.all(
        (balance?.groupBalances || []).map((gb) => groups.get(gb.groupId).catch(() => null)),
      );
      setMyBalance(balance);
      setMyGroups(details.filter(Boolean));
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) return <Loading label="Loading your groups" />;

  if (loadError && !myBalance) {
    return (
      <main className="page">
        <div className="panel empty">
          <h1>Your groups didn’t load</h1>
          <p>{loadError}. If this keeps happening, log out and back in.</p>
          <button className="btn btn-primary" onClick={() => { setLoading(true); loadData(); }}>Try again</button>
        </div>
      </main>
    );
  }

  const netInGroup = (groupId) =>
    myBalance?.groupBalances?.find((gb) => gb.groupId === groupId)?.netBalanceInGroup;

  return (
    <main className="page">
      {myGroups.length > 0 && (
        <section className="standing">
          <h1>
            {STANDING[direction(myBalance.netBalance)]}{' '}
            <span className="standing-total">{formatAmount(myBalance.netBalance)}</span>
          </h1>
          <dl>
            <dt>Coming to you</dt>
            <dd className="amount">{formatAmount(myBalance.totalOwedToUser)}</dd>
            <dt>To pay</dt>
            <dd className="amount">{formatAmount(myBalance.totalUserOwes)}</dd>
          </dl>
        </section>
      )}

      <div className="section-head">
        <h2>Your groups</h2>
        <div className="actions">
          <button className="btn btn-outline" onClick={() => setOpenModal('open')}>Open by ID</button>
          <button className="btn btn-primary" onClick={() => setOpenModal('create')}><Icon name="plus" />New group</button>
        </div>
      </div>

      {myGroups.length === 0 ? (
        <div className="panel empty">
          <h3>Start with a group</h3>
          <p>Make one for a trip, a flat or a regular dinner crowd, then add people and what each of them paid for.</p>
          <button className="btn btn-primary" onClick={() => setOpenModal('create')}><Icon name="plus" />New group</button>
        </div>
      ) : (
        <ul className="group-list">
          {myGroups.map((group) => <GroupRow key={group.id} group={group} net={netInGroup(group.id)} />)}
        </ul>
      )}

      {openModal === 'create' && <CreateGroup onClose={() => setOpenModal(null)} />}
      {openModal === 'open' && <OpenGroup onClose={() => setOpenModal(null)} />}
    </main>
  );
}

function GroupRow({ group, net }) {
  const way = direction(net);
  return (
    <li>
      <Link className="group-row" to={`/groups/${group.id}`}>
        <span className="group-row-name">{group.name}</span>
        <AvatarStack members={group.members || []} />
        <span className={`group-row-balance ${TONES[way]}`}>
          {way === 0 ? 'settled up' : (
            <>{way > 0 ? 'you get back' : 'you owe'} <span className="amount">{formatAmount(net)}</span></>
          )}
        </span>
        <Icon name="right" />
      </Link>
    </li>
  );
}

function CreateGroup({ onClose }) {
  return (
    <GroupModal
      title="New group" label="Group name" placeholder="Goa trip 2026" submitLabel="Create group" busyLabel="Creating…"
      getGroup={(name) => groups.create({ name })} onClose={onClose}
    />
  );
}

function OpenGroup({ onClose }) {
  return (
    <GroupModal
      title="Open a group by ID" label="Group ID" hint="Anyone in the group can copy it from the group’s page."
      submitLabel="Open group" busyLabel="Opening…"
      getGroup={(id) => groups.get(encodeURIComponent(id))} onClose={onClose}
    />
  );
}

/** One text field that resolves to a group, then takes you there. */
function GroupModal({ title, label, hint, placeholder, submitLabel, busyLabel, getGroup, onClose }) {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const group = await getGroup(value.trim());
      navigate(`/groups/${group.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <Field label={label} hint={hint}>
          {(id) => (
            <input id={id} className="input" placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} required data-autofocus />
          )}
        </Field>
        <FormError>{error}</FormError>
        <SubmitButton busy={busy} busyLabel={busyLabel}>{submitLabel}</SubmitButton>
      </form>
    </Modal>
  );
}
