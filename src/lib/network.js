export function assertOnline(isOnline = globalThis.navigator?.onLine) {
  if (isOnline === false) {
    const error = new Error('인터넷 연결을 확인해 주세요.');
    error.code = 'offline';
    throw error;
  }
}
