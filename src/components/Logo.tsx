/**
 * The Kezzo logo with a transparent background, so it sits directly on the page (no white card).
 * Black letters on light backgrounds, white letters on dark ones; the dot stays orange.
 * Give the height with a class, for example "h-8". Use onDark on a dark bar.
 */
export function Logo({ className = 'h-8', onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <img
      src={onDark ? '/logo-dark.png' : '/logo-light.png'}
      alt="Kezzo" width={584} height={262}
      className={`block w-auto shrink-0 ${className}`}
      style={{ aspectRatio: '584 / 262' }}
    />
  );
}
