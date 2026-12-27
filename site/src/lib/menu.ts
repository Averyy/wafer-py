export const introduction = 'Introduction';

export const menu: { group: string; pages: Record<string, string> }[] = [
  {
    group: 'Basics',
    pages: {
      [introduction]: 'Install wafer, make a first request, and reuse a session in sync or async Python.',
      'Session Configuration': 'Every option SyncSession and AsyncSession accept: timeouts, retries, proxies, headers, cookies and the browser solver.',
      'HTTP Methods': "wafer's request functions and the options each request accepts.",
      'Response API': 'What a WaferResponse contains: status, text, JSON, headers, cookies, redirects, retries and the challenge type.',
      Errors: 'The exceptions wafer raises, what each one means and what it carries.',
      Logging: "Turn on wafer's log messages with Python's logging module.",
    },
  },
  {
    group: 'Fingerprints',
    pages: {
      'TLS Fingerprinting': "How wafer matches a real browser's TLS, HTTP/2 and request headers, and how to pick another browser.",
      'Safari Profile': 'Send requests as Safari on macOS, with its TLS, HTTP/2 and header order.',
      'iOS Safari Profile': 'Send requests as Safari on an iPhone, with its own TLS and HTTP/2 identity.',
      'Opera Mini Profile': 'Fetch server-rendered pages as Opera Mini in its data-saving mode.',
      'Embed Mode': 'Send requests as if an iframe or a fetch() call on another page had made them.',
    },
  },
  {
    group: 'Challenges',
    pages: {
      'Challenge Detection': 'Every challenge and block type wafer identifies, how it recognizes each one and what handles it.',
      'Inline Solvers': 'The challenges wafer answers over HTTP, without a browser.',
      'Browser Solving': 'Set up the browser solver, render pages built with JavaScript, and drive a hardened browser yourself.',
      'reCAPTCHA v3 token minting': 'Get a reCAPTCHA v3 token without opening a browser.',
      'Imperva / Incapsula (no-browser bypass)': "How wafer gets past Imperva's TLS check without a browser, and when it needs one.",
      'Iframe Intercept': 'Load an embedding page in Chrome and collect the responses and cookies of its iframe.',
      Limits: "What wafer can't solve, such as Arkose FunCaptcha, DataDome's slider and hCaptcha's image rounds.",
    },
  },
  {
    group: 'Cookies, pacing and retries',
    pages: {
      'Cookie Cache': 'Keep solved challenges between runs by saving their cookies in a folder.',
      'Rate Limiting': 'Set a minimum gap and a random delay between requests to the same host.',
      'Retry and Rotation': "When wafer retries, when it switches to another browser's fingerprint, and what happens when its attempts run out.",
    },
  },
];

export const leftOut = ['Mouse Recorder (Mousse)', 'LLM Integration', 'Development', 'License'];
