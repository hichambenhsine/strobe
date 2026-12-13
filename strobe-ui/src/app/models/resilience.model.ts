/**
 * Data contracts mirroring backend StrobeCircuitBreakerDto.
 */

export type CircuitBreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN' | 'FORCED_OPEN' | 'DISABLED' | string;
export type ManualTransitionState = 'CLOSED' | 'FORCED_OPEN' | 'DISABLED';

export interface CircuitBreakerMetrics {
  failureRate?: number;
  slowCallRate?: number;
  bufferedCalls?: number;
  failedCalls?: number;
  slowCalls?: number;
  [key: string]: unknown;
}

export interface StrobeCircuitBreaker {
  serviceName: string;
  name: string;
  state: CircuitBreakerState;
  metrics: CircuitBreakerMetrics;
}
