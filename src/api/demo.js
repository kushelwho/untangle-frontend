/**
 * In-memory stand-in for the group endpoints in client.js, used by the demo page.
 * It lives only in this module, so refreshing the page starts it over.
 * Amounts are kept in paise and mirror the backend's rounding.
 */
export const DEMO_GROUP_ID = 'demo';
export const DEMO_USER_ID = 'you';

const DAY = 24 * 60 * 60 * 1000;
const toPaise = (rupees) => Math.round(Number(rupees) * 100);
const toRupees = (paise) => paise / 100;

function createDemoApi() {
  let nextId = 1;
  const newId = () => `demo-${nextId++}`;

  const members = [
    { id: DEMO_USER_ID, name: 'You' },
    { id: 'meera', name: 'Meera' },
    { id: 'kabir', name: 'Kabir' },
    { id: 'zoya', name: 'Zoya' },
    { id: 'arjun', name: 'Arjun' },
  ];
  let expenses = [];
  const payments = [];

  const nameOf = (id) => members.find((member) => member.id === id)?.name;

  function splitExpense(total, { splitType, splits }) {
    if (splitType === 'EXACT') {
      return splits.map((split) => ({ userId: split.userId, owed: toPaise(split.amount) }));
    }
    const shares = splitType === 'PERCENTAGE'
      ? splits.map((split) => ({
        userId: split.userId,
        percentage: split.percentage,
        owed: Math.floor((total * Math.round(split.percentage * 100)) / 10000),
      }))
      : members.map((member) => ({ userId: member.id, owed: Math.floor(total / members.length) }));

    // Hand leftover paise to the first people in the list
    const leftover = total - shares.reduce((sum, share) => sum + share.owed, 0);
    return shares.map((share, i) => ({ ...share, owed: share.owed + (i < leftover ? 1 : 0) }));
  }

  function addExpense(body) {
    const total = toPaise(body.amount);
    const expense = {
      id: newId(),
      payerId: body.payerId,
      amount: toRupees(total),
      description: body.description,
      splitType: body.splitType,
      splits: splitExpense(total, body).map(({ owed, ...share }) => ({ ...share, amountOwed: toRupees(owed) })),
    };
    expenses = [...expenses, expense];
    return expense;
  }

  function addPayment({ payerId, recipientId, amount }, createdAt = new Date()) {
    const payment = {
      id: newId(),
      payerId, payerName: nameOf(payerId),
      recipientId, recipientName: nameOf(recipientId),
      amount,
      createdAt: createdAt.toISOString(),
    };
    payments.unshift(payment);
    return payment;
  }

  /** Every movement as "borrower owes payer"; a payment back is a debt the other way. */
  function ledger() {
    return [
      ...expenses.flatMap((expense) => expense.splits
        .filter((split) => split.userId !== expense.payerId)
        .map((split) => ({ payer: expense.payerId, borrower: split.userId, amount: toPaise(split.amountOwed) }))),
      ...payments.map((payment) => ({ payer: payment.payerId, borrower: payment.recipientId, amount: toPaise(payment.amount) })),
    ];
  }

  function netBalances() {
    const net = new Map(members.map((member) => [member.id, 0]));
    ledger().forEach(({ payer, borrower, amount }) => {
      net.set(payer, net.get(payer) + amount);
      net.set(borrower, net.get(borrower) - amount);
    });
    return net;
  }

  function pairwiseBalances() {
    const entries = ledger();
    const owes = (from, to) => entries
      .filter((entry) => entry.borrower === from && entry.payer === to)
      .reduce((sum, entry) => sum + entry.amount, 0);

    return members.flatMap((a, i) => members.slice(i + 1).flatMap((b) => {
      const net = owes(a.id, b.id) - owes(b.id, a.id);
      if (net === 0) return [];
      const [borrower, payer] = net > 0 ? [a, b] : [b, a];
      return [{
        borrowerId: borrower.id, borrowerName: borrower.name,
        payerId: payer.id, payerName: payer.name,
        amount: toRupees(Math.abs(net)),
      }];
    }));
  }

  /** Same greedy match as the backend: biggest debtor pays biggest creditor, repeat. */
  function settlementPlan() {
    const people = [...netBalances()].map(([id, net]) => ({ id, net }));
    const transactions = [];
    for (;;) {
      people.sort((a, b) => a.net - b.net);
      const from = people[0];
      const to = people[people.length - 1];
      const amount = Math.min(-from.net, to.net);
      if (amount <= 0) break;
      from.net += amount;
      to.net -= amount;
      transactions.push({
        fromUserId: from.id, fromUserName: nameOf(from.id),
        toUserId: to.id, toUserName: nameOf(to.id),
        amount: toRupees(amount),
      });
    }
    return { transactions, totalTransactions: transactions.length };
  }

  [
    { payerId: 'kabir', amount: 18400, description: 'Beach house, 3 nights', splitType: 'EQUAL' },
    { payerId: DEMO_USER_ID, amount: 7250, description: 'Scooter rentals', splitType: 'EQUAL' },
    { payerId: 'meera', amount: 5340, description: 'Seafood dinner', splitType: 'EQUAL' },
    { payerId: 'arjun', amount: 4100, description: 'Airport cabs', splitType: 'EQUAL' },
    {
      payerId: DEMO_USER_ID, amount: 3000, description: 'Scuba lesson', splitType: 'PERCENTAGE',
      splits: [
        { userId: DEMO_USER_ID, percentage: 50 },
        { userId: 'zoya', percentage: 25 },
        { userId: 'arjun', percentage: 25 },
      ],
    },
  ].forEach(addExpense);
  addPayment({ payerId: 'arjun', recipientId: 'kabir', amount: 1500 }, new Date(Date.now() - 2 * DAY));
  addPayment({ payerId: 'zoya', recipientId: 'kabir', amount: 1000 }, new Date(Date.now() - DAY));

  return {
    groups: {
      get: async () => ({ id: DEMO_GROUP_ID, name: 'Goa trip', members: [...members] }),
      addMember: async (groupId, { name }) => {
        if (members.some((member) => member.name.toLowerCase() === name.toLowerCase())) {
          throw new Error(`${name} is already in this group`);
        }
        members.push({ id: newId(), name });
      },
    },
    expenses: {
      list: async () => expenses,
      create: async (groupId, body) => addExpense(body),
      delete: async (groupId, expenseId) => {
        expenses = expenses.filter((expense) => expense.id !== expenseId);
      },
    },
    balances: {
      group: async () => {
        const net = netBalances();
        return {
          memberBalances: members.map(({ id, name }) => ({ userId: id, name, netBalance: toRupees(net.get(id)) })),
          pairwiseBalances: pairwiseBalances(),
        };
      },
    },
    settlements: {
      settleUp: async (groupId, body) => addPayment(body),
      plan: async () => settlementPlan(),
      history: async () => [...payments],
    },
  };
}

export const demoApi = createDemoApi();
