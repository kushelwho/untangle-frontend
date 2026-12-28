import { formatAmount, formatDate } from '../lib/format';

export default function SettlementHistory({ history, people }) {
  return (
    <section className="panel">
      <div className="panel-head"><h2>Payments made</h2></div>
      {!history && <p className="muted">Past payments didn’t load. Refresh the page to try again.</p>}
      {history?.length === 0 && <p className="muted">None yet. Record one when someone pays another member back.</p>}
      <ul>
        {history?.map((payment) => (
          <li className="payment" key={payment.id}>
            <div>
              <p>
                <strong>{people.name(payment.payerId, payment.payerName)}</strong> paid{' '}
                <strong>{people.object(payment.recipientId, payment.recipientName)}</strong>
              </p>
              <p className="muted">{formatDate(payment.createdAt)}</p>
            </div>
            <span className="amount">{formatAmount(payment.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
