/**
 * An outbound link. It opens in a new tab, and the arrow icon is what says
 * so. Screen readers get the same warning as hidden text, because the icon
 * is hidden from them.
 *
 * `noopener` stops the opened page from reaching back into this one through
 * `window.opener`. `noreferrer` also implies it, but both are given so it
 * still holds if a caller overrides `rel`.
 */
export function ExternalLink({
  href,
  children,
  className,
  rel = "noopener noreferrer",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  rel?: string;
}) {
  return (
    <a href={href} className={className} target="_blank" rel={rel}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
      <svg
        className="ext-icon"
        viewBox="0 0 12 12"
        width="11"
        height="11"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M4.5 2h5.5v5.5M9.8 2.2 5 7M8 8.5V10H2V4h1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
