export const BaseIcon = ({
  size = 26,
  ring = "#D3DEF8",
}: {
  size?: number;
  ring?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    fill="none"
    viewBox="0 0 26 26"
  >
    <path
      fill={ring}
      d="M13 0c7.18 0 13 5.82 13 13s-5.82 13-13 13S0 20.18 0 13 5.82 0 13 0"
    ></path>
    <path
      fill="#2563EB"
      d="M23 13c0 5.523-4.477 10-10 10S3 18.523 3 13 7.477 3 13 3s10 4.477 10 10"
    ></path>
    <path
      fill="#fff"
      d="M12.99 19c3.32 0 6.01-2.686 6.01-6s-2.69-6-6.01-6A6.007 6.007 0 0 0 7 12.496h7.945v1.008H7A6.007 6.007 0 0 0 12.99 19"
    ></path>
  </svg>
);

export const TwitterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="17"
    height="15"
    fill="none"
    viewBox="0 0 17 15"
  >
    <path
      fill="#fff"
      d="M12.698 0h2.472L9.769 6.177l6.354 8.406h-4.975L7.25 9.485l-4.459 5.098H.318l5.777-6.607L0 0h5.101l3.523 4.66zm-.868 13.103h1.37l-8.843-11.7h-1.47z"
    ></path>
  </svg>
);

export const MailIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="14"
    fill="none"
    viewBox="0 0 18 14"
  >
    <rect
      x="0.75"
      y="0.75"
      width="16.5"
      height="12.5"
      rx="2.25"
      stroke="#fff"
      strokeWidth="1.5"
    />
    <path
      d="m1.5 2 7.5 5.5L16.5 2"
      stroke="#fff"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const InstagramIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 16 16"
  >
    <path
      fill="#fff"
      d="M7.917 1.426c2.113 0 2.364.008 3.199.046a4.4 4.4 0 0 1 1.47.273c.343.127.654.33.91.593.263.255.465.566.592.91.175.47.267.968.273 1.47.038.834.046 1.085.046 3.199s-.008 2.364-.046 3.199a4.4 4.4 0 0 1-.273 1.47 2.62 2.62 0 0 1-1.503 1.502c-.47.175-.967.267-1.47.273-.834.038-1.085.046-3.198.046s-2.365-.008-3.2-.046c-.502-.006-.999-.098-1.47-.273a2.45 2.45 0 0 1-.91-.592 2.45 2.45 0 0 1-.592-.91 4.4 4.4 0 0 1-.273-1.47c-.038-.835-.046-1.086-.046-3.2s.008-2.364.046-3.198a4.4 4.4 0 0 1 .273-1.47c.127-.344.33-.655.593-.91.255-.263.566-.466.91-.593a4.4 4.4 0 0 1 1.47-.273c.834-.038 1.085-.046 3.199-.046m0-1.426c-2.15 0-2.42.01-3.264.047A5.8 5.8 0 0 0 2.73.415a3.9 3.9 0 0 0-1.402.914 3.9 3.9 0 0 0-.914 1.402 5.8 5.8 0 0 0-.367 1.922C.008 5.497 0 5.767 0 7.917s.01 2.42.047 3.264c.014.656.138 1.306.368 1.921a3.9 3.9 0 0 0 .914 1.403c.396.402.874.714 1.402.913.615.23 1.265.354 1.922.367.844.04 1.114.048 3.264.048s2.42-.009 3.264-.047a5.8 5.8 0 0 0 1.921-.368 4.05 4.05 0 0 0 2.316-2.316c.23-.615.354-1.265.367-1.921.04-.845.048-1.115.048-3.264s-.009-2.42-.047-3.264a5.8 5.8 0 0 0-.368-1.922 3.9 3.9 0 0 0-.914-1.402 3.9 3.9 0 0 0-1.402-.914 5.8 5.8 0 0 0-1.921-.367C10.336.008 10.066 0 7.917 0m0 3.851a4.065 4.065 0 1 0 0 8.131 4.065 4.065 0 0 0 0-8.13m0 6.705a2.64 2.64 0 1 1 0-5.278 2.64 2.64 0 0 1 0 5.278m4.226-7.815a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9"
    ></path>
  </svg>
);

// The direction wheel's pause button (Figma "Palo Alto", node 3656:83). Its
// arrows are one drawing, in components/home/trend-arrow.tsx.
export const WheelPauseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    fill="none"
    viewBox="0 0 14 14"
  >
    <path
      d="M2.33333 3.5C2.33333 2.5335 3.11684 1.75 4.08333 1.75C5.04983 1.75 5.83333 2.5335 5.83333 3.5V10.5C5.83333 11.4665 5.04983 12.25 4.08333 12.25C3.11684 12.25 2.33333 11.4665 2.33333 10.5V3.5Z"
      fill="currentColor"
    />
    <path
      d="M8.16667 3.5C8.16667 2.5335 8.95014 1.75 9.91667 1.75C10.8832 1.75 11.6667 2.5335 11.6667 3.5V10.5C11.6667 11.4665 10.8832 12.25 9.91667 12.25C8.95014 12.25 8.16667 11.4665 8.16667 10.5V3.5Z"
      fill="currentColor"
    />
  </svg>
);

// Not in the design, which only shows pause. Both icons take the colour of
// their button (the wheel's is #7875F5).
export const WheelPlayIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    fill="none"
    viewBox="0 0 14 14"
  >
    <path
      d="M4 2.6c0-.8.87-1.28 1.54-.85l6.1 3.9c.62.4.62 1.3 0 1.7l-6.1 3.9C4.87 11.68 4 11.2 4 10.4z"
      fill="currentColor"
    />
  </svg>
);

export const ArcChevronIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    fill="none"
    viewBox="0 0 12 12"
  >
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M7.5 2.5 4 6l3.5 3.5"
    ></path>
  </svg>
);
