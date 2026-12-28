beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => vi.unstubAllGlobals());

it('shares the lookup and caches an IPv4 result without external calls', async () => {
  const { getVisitorIp } = await import('@/lib/visitorIp');
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ ip: '203.0.113.4' }));
  expect(getVisitorIp()).toBe(getVisitorIp());
  expect(await getVisitorIp()).toBe('203.0.113.4');
  expect(await getVisitorIp()).toBe('203.0.113.4');
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('extracts IPv4 from Cloudflare trace for an IPv6 visitor', async () => {
  const { getVisitorIp } = await import('@/lib/visitorIp');
  vi.mocked(fetch)
    .mockResolvedValueOnce(Response.json({ ip: '2001:db8::1' }))
    .mockResolvedValueOnce(new Response('a=1\nip=192.0.2.4\nb=2'));
  expect(await getVisitorIp()).toBe('192.0.2.4');
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('tries ipify with the same deadline if trace fails', async () => {
  const { getVisitorIp } = await import('@/lib/visitorIp');
  vi.mocked(fetch)
    .mockResolvedValueOnce(Response.json({ ip: '2001:db8::1' }))
    .mockRejectedValueOnce(new Error('blocked'))
    .mockResolvedValueOnce(new Response('192.0.2.5'));
  expect(await getVisitorIp()).toBe('192.0.2.5');
  const calls = vi.mocked(fetch).mock.calls;
  expect(calls[2][1]?.signal).toBe(calls[1][1]?.signal);
});

it('retries failed lookups and keeps IPv6 when IPv4 is unavailable', async () => {
  const { getVisitorIp } = await import('@/lib/visitorIp');
  vi.mocked(fetch)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json({ ip: '2001:db8::1' }))
    .mockResolvedValueOnce(new Response('ip=2001:db8::1'))
    .mockResolvedValueOnce(new Response('999.1.1.1'));
  expect(await getVisitorIp()).toBeNull();
  expect(await getVisitorIp()).toBe('2001:db8::1');
});
