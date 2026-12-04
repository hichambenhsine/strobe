import { HttpErrorResponse } from '@angular/common/http';

export interface ProblemDetail {
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
}

export function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as ProblemDetail | null;
    if (body && typeof body === 'object' && body.detail) {
      return body.detail;
    }
    if (err.status === 0) {
      return 'Network error: host service is unreachable';
    }
    return `${err.status} ${err.statusText || fallback}`;
  }
  return fallback;
}
