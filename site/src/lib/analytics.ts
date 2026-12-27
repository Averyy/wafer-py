interface Setting {
  scriptSrc?: string;
  viewEndpoint?: string;
  eventEndpoint?: string;
  sessionEndpoint?: string;
}

const absolute = (path?: string) => path && new URL(path, 'https://www.wafer-py.com/').pathname;

export function analytics() {
  const { VERCEL_ENV, VERCEL_OBSERVABILITY_CLIENT_CONFIG } = process.env;
  if (VERCEL_ENV !== 'production') return;
  const setting: Setting = JSON.parse(VERCEL_OBSERVABILITY_CLIENT_CONFIG || '{}').analytics ?? {};
  return {
    src: absolute(setting.scriptSrc) ?? '/_vercel/insights/script.js',
    'data-view-endpoint': absolute(setting.viewEndpoint),
    'data-event-endpoint': absolute(setting.eventEndpoint),
    'data-session-endpoint': absolute(setting.sessionEndpoint),
  };
}
