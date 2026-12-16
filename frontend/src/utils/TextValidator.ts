const textLength = (value: string) => Array.from(value.trim()).length;

export const isValidTitle = (title: string): boolean => {
  const length = textLength(title);
  return length >= 1 && length <= 50;
};

export const isValidDetail = (detail: string): boolean => {
  const length = textLength(detail);
  return length >= 10 && length <= 2000;
};
