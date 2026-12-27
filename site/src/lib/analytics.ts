interface Setting {
  scriptSrc?: string;
  viewEndpoint?: string;
  eventEndpoint?: string;
  sessionEndpoint?: string;
}

export function analytics() {
  const { VERCEL_ENV, VERCEL_OBSERVABILITY_CLIENT_CONFIG } = process.env;
  if (VERCEL_ENV !== 'production') return;
  const setting: Setting = JSON.parse(VERCEL_OBSERVABILITY_CLIENT_CONFIG || '{}').analytics ?? {};
  return {
    src: setting.scriptSrc ?? '/_vercel/insights/script.js',
    'data-view-endpoint': setting.viewEndpoint,
    'data-event-endpoint': setting.eventEndpoint,
    'data-session-endpoint': setting.sessionEndpoint,
  };
}
