export const toDate = (value: string): Date => new Date(value);

export const isValidDate = (value: Date): boolean => !Number.isNaN(value.getTime());
