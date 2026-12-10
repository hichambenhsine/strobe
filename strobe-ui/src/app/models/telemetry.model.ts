/**
 * Data contracts modeling standard Spring Boot Actuator /health and /info payloads.
 */

export interface ActuatorDiskDetails {
  total: number;
  free: number;
  threshold: number;
  path?: string;
  exists?: boolean;
}

export interface ActuatorHealthComponent {
  status: string;
  details?: ActuatorDiskDetails | Record<string, unknown>;
}

export interface ActuatorHealthResponse {
  status: string;
  components?: Record<string, ActuatorHealthComponent>;
}

export interface ActuatorBuildInfo {
  artifact?: string;
  name?: string;
  version?: string;
  group?: string;
  time?: string;
}

export interface ActuatorGitInfo {
  branch?: string;
  commit?: {
    id?: string;
    time?: string;
  };
}

export interface ActuatorInfoResponse {
  build?: ActuatorBuildInfo;
  git?: ActuatorGitInfo;
  [key: string]: unknown;
}
