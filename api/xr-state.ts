interface AnalyticsPayload {
  event: string;
  properties: Record<string, unknown>;
  distinct_id: string;
  timestamp: string;
}

interface VercelRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface VercelResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body: string): void;
}

const MAX_BODY_BYTES = 1024 * 1024;
const DEFAULT_POSTHOG_HOST = 'https://eu.i.posthog.com';
const serverEnv = (
  globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }
).process?.env ?? {};

function respond(
  response: VercelResponse,
  statusCode: number,
  body: Record<string, unknown>,
) {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(body));
}

function readRequestBody(request: VercelRequest): unknown {
  if (typeof request.body === 'string') {
    if (new TextEncoder().encode(request.body).byteLength > MAX_BODY_BYTES) {
      throw new RangeError('Request body exceeds the allowed size.');
    }
    return JSON.parse(request.body);
  }
  if (request.body === undefined) {
    throw new SyntaxError('Request body is missing.');
  }
  if (new TextEncoder().encode(JSON.stringify(request.body)).byteLength > MAX_BODY_BYTES) {
    throw new RangeError('Request body exceeds the allowed size.');
  }
  return request.body;
}

function isAnalyticsPayload(value: unknown): value is AnalyticsPayload {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const payload = value as Record<string, unknown>;
  return (
    typeof payload.event === 'string' &&
    payload.event.length > 0 &&
    payload.event.length <= 200 &&
    typeof payload.distinct_id === 'string' &&
    payload.distinct_id.length > 0 &&
    payload.distinct_id.length <= 200 &&
    typeof payload.timestamp === 'string' &&
    Number.isFinite(Date.parse(payload.timestamp)) &&
    typeof payload.properties === 'object' &&
    payload.properties !== null &&
    !Array.isArray(payload.properties)
  );
}

function getPostHogEndpoint(): string {
  const configuredHost =
    serverEnv.VITE_POSTHOG_HOST || serverEnv.POSTHOG_HOST || DEFAULT_POSTHOG_HOST;
  const parsedHost = new URL(
    configuredHost.includes('://') ? configuredHost : `https://${configuredHost}`,
  );
  if (
    parsedHost.protocol !== 'https:' ||
    !['eu.i.posthog.com', 'us.i.posthog.com'].includes(parsedHost.hostname) ||
    parsedHost.username ||
    parsedHost.password
  ) {
    throw new Error('POSTHOG_HOST must be an EU or US PostHog ingest host.');
  }
  return `${parsedHost.origin}/i/v0/e/`;
}

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return respond(response, 405, { ok: false, error: 'Method not allowed.' });
  }

  const contentType = request.headers['content-type'];
  if (typeof contentType !== 'string' || !contentType.toLowerCase().includes('application/json')) {
    return respond(response, 415, { ok: false, error: 'Content-Type must be application/json.' });
  }

  let payload: unknown;
  try {
    payload = readRequestBody(request);
  } catch (error) {
    const statusCode = error instanceof RangeError ? 413 : 400;
    return respond(response, statusCode, {
      ok: false,
      error: statusCode === 413 ? 'Request body too large.' : 'Invalid JSON body.',
    });
  }

  if (!isAnalyticsPayload(payload)) {
    return respond(response, 400, { ok: false, error: 'Invalid analytics payload.' });
  }

  const apiKey = serverEnv.VITE_POSTHOG_KEY || serverEnv.POSTHOG_KEY;
  if (!apiKey || apiKey === 'phc_votre_cle_ici') {
    console.error('[Analytics] PostHog API key is not configured.');
    return respond(response, 503, { ok: false, error: 'Analytics is unavailable.' });
  }

  let endpoint: string;
  try {
    endpoint = getPostHogEndpoint();
  } catch (error) {
    console.error('[Analytics] Invalid PostHog host configuration:', error);
    return respond(response, 500, { ok: false, error: 'Analytics is unavailable.' });
  }

  try {
    const posthogResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        event: payload.event,
        distinct_id: payload.distinct_id,
        properties: payload.properties,
        timestamp: payload.timestamp,
      }),
    });

    if (!posthogResponse.ok) {
      console.error(`[Analytics] PostHog returned ${posthogResponse.status}.`);
      return respond(response, 502, { ok: false, error: 'Analytics delivery failed.' });
    }
    return respond(response, 200, { ok: true });
  } catch (error) {
    console.error('[Analytics] Could not reach PostHog:', error);
    return respond(response, 502, { ok: false, error: 'Analytics delivery failed.' });
  }
}
