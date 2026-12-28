const THREAD_COUNT = 8;

/**
 * Looks up how to show each member of a group: their name ("You" for the
 * signed-in user) and the thread colour they keep across every panel.
 */
export function createPeople(members, currentUserId) {
  const byId = new Map(
    members.map((member, index) => [member.id, { ...member, color: threadColor(index) }]),
  );

  return {
    list: [...byId.values()],
    isYou: (id) => id === currentUserId,
    color: (id) => byId.get(id)?.color || 'var(--ink-soft)',
    fullName: (id, fallback) => byId.get(id)?.name || fallback || 'Former member',
    name: (id, fallback) => (id === currentUserId ? 'You' : byId.get(id)?.name || fallback || 'Former member'),
    object: (id, fallback) => (id === currentUserId ? 'you' : byId.get(id)?.name || fallback || 'Former member'),
  };
}

export function threadColor(index) {
  return `var(--thread-${(index % THREAD_COUNT) + 1})`;
}

export function initial(name) {
  return (name?.trim()?.[0] || '?').toUpperCase();
}
