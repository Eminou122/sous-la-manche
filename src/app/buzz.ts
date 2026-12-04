/** A short vibration on phones that support it; silently nothing elsewhere. */
export function buzz(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
}
