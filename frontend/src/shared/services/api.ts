import { getInterfaceSettings } from '../../app/interfacePreferences';
const apiRoot = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export function mediaUrl(relative: string) {
  if (!relative.startsWith('/api/')) return relative;
  return apiRoot + relative.slice(4);
}

export class ApiError extends Error {
  constructor(readonly status: number, readonly requestId?: string) {
    super('API request failed');
  }
}
const errors = {
  uz: { network: 'Ulanishda muammo yuz berdi. Qayta urinib ko‘ring.', server: 'Serverga ulanib bo‘lmadi. Birozdan keyin qayta urinib ko‘ring.', unknown: 'So‘rovni bajarishda xatolik yuz berdi.',
    statuses: { 400: 'Ma’lumotlarni tekshirib, qayta urinib ko‘ring.', 401: 'Kirish ma’lumotlari noto‘g‘ri yoki sessiya muddati tugagan.',
      404: 'So‘ralgan ma’lumot topilmadi.', 409: 'Bu amalni hozir bajarib bo‘lmadi.', 422: 'Kiritilgan ma’lumotlar talabga javob bermadi.',
      429: 'So‘rovlar ko‘payib ketdi. Birozdan keyin qayta urining.', 503: 'Xizmat vaqtincha ishlamayapti. Birozdan keyin qayta urining.' } },
  en: { network: 'Connection failed. Please try again.', server: 'The server could not be reached. Try again shortly.', unknown: 'The request failed.',
    statuses: { 400: 'Check your details and try again.', 401: 'Your credentials are incorrect or your session expired.',
      404: 'The requested information was not found.', 409: 'This action could not be completed.', 422: 'The information you entered is invalid.',
      429: 'Too many requests. Try again shortly.', 503: 'The service is temporarily unavailable. Try again shortly.' } },
  ru: { network: 'Ошибка соединения. Попробуйте снова.', server: 'Не удалось связаться с сервером. Попробуйте чуть позже.', unknown: 'Не удалось выполнить запрос.',
    statuses: { 400: 'Проверьте данные и попробуйте снова.', 401: 'Данные для входа неверны или сеанс истёк.',
      404: 'Запрошенные данные не найдены.', 409: 'Не удалось выполнить это действие.', 422: 'Введённые данные не соответствуют требованиям.',
      429: 'Слишком много запросов. Попробуйте чуть позже.', 503: 'Сервис временно недоступен. Попробуйте чуть позже.' } },
};

export function explain(error: unknown, custom: Readonly<Record<number, string>> = {}) {
  const copy = errors[getInterfaceSettings().language];
  if (!(error instanceof ApiError)) return copy.network;
  if (error.status >= 500 && !error.requestId) return copy.server;
  const statuses: Readonly<Record<number, string>> = copy.statuses;
  return custom[error.status] ?? statuses[error.status] ?? copy.unknown;
}

const unauthorizedListeners = new Set<(rejectedToken: string) => Promise<string | undefined>>();
export function observeUnauthorized(listener: (rejectedToken: string) => Promise<string | undefined>) {
  unauthorizedListeners.add(listener);
  return () => { unauthorizedListeners.delete(listener); };
}

export async function api<T>(path: string, options: { token?: string; method?: string; body?: unknown; signal?: AbortSignal; keepalive?: boolean } = {}): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (options.token) headers.set('Authorization', 'Bearer ' + options.token);
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  const request = () => fetch(apiRoot + path, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
    keepalive: options.keepalive,
  });
  let response = await request();
  if (response.status === 401 && response.headers.get('WWW-Authenticate')?.includes('invalid_token') && options.token && !options.signal?.aborted) {
    for (const listener of unauthorizedListeners) {
      const renewed = await listener(options.token);
      if (renewed && renewed !== options.token) {
        headers.set('Authorization', 'Bearer ' + renewed);
        response = await request();
        break;
      }
    }
  }
  if (!response.ok) throw new ApiError(response.status, response.headers.get('X-Request-Id') ?? undefined);
  if (response.status === 204 || (response.status === 202 && !response.headers.get('Content-Type')?.includes('json'))) return undefined as T;
  return response.json() as Promise<T>;
}
