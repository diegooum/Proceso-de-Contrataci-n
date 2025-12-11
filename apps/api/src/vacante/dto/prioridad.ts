export const PrioridadValues = ['BAJA', 'MEDIA', 'ALTA'] as const;
export type Prioridad = (typeof PrioridadValues)[number];