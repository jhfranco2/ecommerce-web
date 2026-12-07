/** Contratos de datos correspondientes a la API de comercio electrónico. */
export interface AuditEvent {
  eventId: number;
  userId: number | null;
  actionName: string;
  entityName: string;
  entityId: number;
  occurredAt: string;
  oldData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
}
