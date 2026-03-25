interface WaveSvgProps {
  className?: string;
}

export function WaveSvg({ className = "" }: WaveSvgProps) {
  return (
    <svg
      viewBox="0 0 1200 120"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d="M0,60 C200,120 400,0 600,60 C800,120 1000,0 1200,60 L1200,120 L0,120 Z"
        fill="#9D10FF"
        opacity="0.1"
      />
      <path
        d="M0,80 C200,140 400,20 600,80 C800,140 1000,20 1200,80"
        fill="none"
        stroke="#9D10FF"
        strokeWidth="2"
        opacity="0.3"
      />
    </svg>
  );
}
