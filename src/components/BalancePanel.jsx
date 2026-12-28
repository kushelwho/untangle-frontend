import { TONES, direction, formatAmount } from '../lib/format';

export default function BalancePanel({ balanceData, people }) {
  const balances = balanceData?.memberBalances || [];
  const largest = Math.max(...balances.map((b) => Math.abs(Number(b.netBalance))), 0.01);

  return (
    <section className="panel">
      <div className="panel-head"><h2>Balances</h2></div>
      {balances.length === 0 && <p className="muted">Balances aren’t available right now.</p>}
      <ul>
        {balances.map((balance) => {
          const way = direction(balance.netBalance);
          const you = people.isYou(balance.userId);
          return (
            <li className="balance" key={balance.userId}>
              <div className="balance-line">
                <span>{people.name(balance.userId, balance.name)}</span>
                <span className={TONES[way]}>
                  {way === 0 && 'settled up'}
                  {way > 0 && (you ? 'get back ' : 'gets back ')}
                  {way < 0 && (you ? 'owe ' : 'owes ')}
                  {way !== 0 && <span className="amount">{formatAmount(balance.netBalance)}</span>}
                </span>
              </div>
              <div className="balance-track" aria-hidden="true">
                {way !== 0 && (
                  <span
                    className={`balance-bar ${TONES[way]}`}
                    style={{ '--size': `${(Math.abs(Number(balance.netBalance)) / largest) * 50}%` }}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
