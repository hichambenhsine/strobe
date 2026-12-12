/**
 * Data contract mirroring backend StrobeRouteDto.
 */
export interface StrobeRoute {
  id: string;
  uri: string;
  path: string;
  predicates: string[];
  filters: string[];
  metadata?: Record<string, unknown>;
  enabled: boolean;
}
