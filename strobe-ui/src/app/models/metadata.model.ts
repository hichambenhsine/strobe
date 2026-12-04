export interface StrobeCoreCapability {
  readOnly: boolean;
}

export interface StrobeActuatorCapability {
  enabled: boolean;
  basePath: string;
}

export interface StrobeProviderCapability {
  enabled: boolean;
  provider: string;
  transport?: string;
}

export interface StrobeCapabilities {
  core?: StrobeCoreCapability;
  actuator?: StrobeActuatorCapability;
  gateway?: StrobeProviderCapability;
  resilience?: StrobeProviderCapability;
  cache?: StrobeProviderCapability;
  metrics?: StrobeProviderCapability;
}

export interface StrobeMetadata {
  applicationName: string;
  capabilities: StrobeCapabilities;
}

export interface ActuatorLink {
  href: string;
  templated: boolean;
}

export interface ActuatorDiscoveryResponse {
  _links?: Record<string, ActuatorLink>;
}

export interface StrobeTargetService {
  id: string;
  label: string;
  prefix: string;
}
