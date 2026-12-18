export function isAuthEndpoint(url = '') {
  let path = url;
  try {
    path = new URL(url, 'http://taskflow.local').pathname;
  } catch {
    path = url.split('?')[0];
  }
  return /^\/auth\/(?:login|register)(?:\/|$)/.test(path);
}

export function shouldHandleUnauthorized(status, url) {
  return status === 401 && !isAuthEndpoint(url);
}

export function clearExpiredSession(windowRef = window) {
  windowRef.localStorage?.removeItem('taskflow_token');
  if (windowRef.dispatchEvent) {
    const event = windowRef.CustomEvent
      ? new windowRef.CustomEvent('taskflow:unauthorized')
      : { type: 'taskflow:unauthorized' };
    windowRef.dispatchEvent(event);
  }

  const pathname = windowRef.location?.pathname || '';
  if (!/^\/(?:login|register)(?:\/|$)/.test(pathname)) {
    windowRef.location?.replace('/login');
  }
}
