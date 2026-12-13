/* Google Play logo, used on the download buttons. */
export default function PlayStoreIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4FC3F7" d="M3.61 1.81 13.79 12 3.61 22.19c-.31-.33-.49-.83-.49-1.47V3.28c0-.64.18-1.14.49-1.47Z" />
      <path fill="#34A853" d="M3.61 1.81c.39-.41 1.04-.45 1.76-.04l11.74 6.69L13.79 12 3.61 1.81Z" />
      <path fill="#EA4335" d="M13.79 12l3.32 3.54-11.74 6.69c-.72.41-1.37.37-1.76-.04L13.79 12Z" />
      <path fill="#FBBC04" d="m17.11 8.46 3.89 2.21c1.1.63 1.1 2.03 0 2.66l-3.89 2.21L13.79 12l3.32-3.54Z" />
    </svg>
  );
}
