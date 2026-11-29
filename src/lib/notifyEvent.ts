import { api } from './api';

/** Tells the server something happened that may deserve an email (it checks everything itself and quietly skips when email is off or not set up). */
export function notifyEvent(kind: 'request' | 'request_update' | 'application' | 'review' | 'follower', id: string): void {
  void api('notify-message', { kind, id }).catch(() => undefined);
}
