function isIPv4(value: string) {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(value) &&
    value.split('.').every((part) => Number(part) <= 255);
}

async function withDeadline<T>(ms: number, run: (signal: AbortSignal) => Promise<T>) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

async function preferIPv4(original: string, signal: AbortSignal) {
  for (const url of ['https://1.1.1.1/cdn-cgi/trace', 'https://api.ipify.org']) {
    try {
      const response = await fetch(url, {
        signal,
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) continue;
      const body = await response.text();
      const candidate = (/^ip=(.+)$/m.exec(body)?.[1] ?? body).trim();
      if (isIPv4(candidate)) return candidate;
    } catch {
      if (signal.aborted) break;
    }
  }
  return original;
}

async function lookup() {
  const ip = await withDeadline(3000, async (signal) => {
    const response = await fetch('/api/visitor', { cache: 'no-store', signal });
    return response.ok ? (await response.json()).ip : null;
  });
  if (typeof ip !== 'string') return null;
  if (isIPv4(ip)) return ip;
  if (!ip.includes(':') || !/^[a-f\d:.]{2,45}$/i.test(ip)) return null;
  return withDeadline(1500, (signal) => preferIPv4(ip, signal));
}

// Share in-flight requests and successful results only for this page lifetime.
let request: Promise<string | null> | undefined;
export function getVisitorIp() {
  request ??= lookup().catch(() => null).then((ip) => {
    if (!ip) request = undefined;
    return ip;
  });
  return request;
}
