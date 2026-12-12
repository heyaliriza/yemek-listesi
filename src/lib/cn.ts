/** Koşullu sınıf adlarını birleştirir: cn('a', ok && 'b') */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
