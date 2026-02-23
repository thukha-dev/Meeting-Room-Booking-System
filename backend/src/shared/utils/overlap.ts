export const hasOverlap = (
  newStart: Date,
  newEnd: Date,
  existingStart: Date,
  existingEnd: Date,
): boolean => {
  return newStart < existingEnd && newEnd > existingStart;
};

export const isValidBookingRange = (start: Date, end: Date): boolean => {
  return start < end;
};
