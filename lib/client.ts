/** Calls our own API and throws the message that the person should read. */
export async function api<T = unknown>(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: object): Promise<T> {
  const res = await fetch(`/api/${path}`, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }).catch(() => null);
  if (!res) throw new Error('No connection. Check your network and try again.');
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Try again.');
  return data;
}

export const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong. Try again.');
