export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill="#0F6B4F" />
      <path
        d="M18 8V26M12 26H24M9 13.5H27"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 13.5L7.5 20H13.5L10.5 13.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 13.5L22.5 20H28.5L25.5 13.5Z"
        stroke="#A7F3D0"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="8.5" r="1.5" fill="#A7F3D0" />
    </svg>
  );
}
