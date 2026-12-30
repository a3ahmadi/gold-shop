export function parseQuote(data) {
  const item = data?.current?.geram18;
  const rials = Number(String(item?.p).replaceAll(',', ''));
  const time = Date.parse(String(item?.ts).replace(' ', 'T') + '+03:30');
  if (!Number.isSafeInteger(rials) || rials <= 0 || !Number.isFinite(time)) throw Error('Invalid gold quote');
  return { toman: Math.round(rials/10), time };
}

export function makeQuoteReader(get = fetch, now = Date.now) {
  let cached, pending, retryAt = 0;
  async function refresh() {
    try {
      const response = await get('https://call1.tgju.org/ajax.json', {
        headers:{Accept:'application/json'}, signal:AbortSignal.timeout(7000)
      });
      if (!response.ok) throw Error('Quote service failed');
      const rate = parseQuote(await response.json());
      if (rate.time > now() + 300000) throw Error('Future rate');
      cached = {...rate, stale:false};
    } catch {
      if (cached) cached = {...cached, stale:true};
    } finally {
      retryAt = now() + 55000;
    }
    return cached;
  }
  return () => {
    if (now() < retryAt) return cached;
    pending ??= refresh().finally(() => { pending = undefined });
    return pending;
  };
}
