export function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Randomizes the order of elements in an array (Fisher-Yates shuffle algorithm)
 * @param array - The array to shuffle
 * @returns A new array with elements in random order
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Gets a random subset of elements from an array
 * @param array - The source array
 * @param count - Number of elements to get
 * @returns A new array with randomly selected elements
 */
export function getRandomItems<T>(array: T[], count: number): T[] {
  if (count >= array.length) return [...array];
  const shuffled = shuffleArray(array);
  return shuffled.slice(0, count);
}