import data from './content.json';
export const catalog = data;
export type Work = (typeof data.works)[number];
export const categories = [
  { id: 'todas', label: 'Todas las obras' },
  { id: 'ilustracion', label: 'Ilustración' },
  { id: 'pintura', label: 'Pintura' },
] as const;
export const categoryLabel = (id: string) => categories.find((c) => c.id === id)?.label ?? id;
