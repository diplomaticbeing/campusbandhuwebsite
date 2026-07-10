// Reusable decorative SVG vectors for visual flair across the site.

export const BlobVector = ({ className = "", color = "currentColor" }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path
      fill={color}
      d="M44.6,-67.6C57.6,-58.5,67.5,-44.7,72.2,-29.7C76.9,-14.7,76.4,1.6,71.4,15.7C66.5,29.9,57.1,42,45.2,52.4C33.3,62.8,18.9,71.6,2.7,68.1C-13.5,64.6,-27,48.9,-39.6,38.2C-52.2,27.5,-63.9,21.8,-69.7,11.7C-75.5,1.5,-75.4,-13.1,-69.6,-25.5C-63.7,-37.9,-52.1,-48.1,-39.4,-57C-26.7,-65.9,-13.3,-73.5,1.6,-75.9C16.5,-78.4,33,-76.8,44.6,-67.6Z"
      transform="translate(100 100)"
    />
  </svg>
);

export const WaveDivider = ({ className = "", flip = false }: { className?: string; flip?: boolean }) => (
  <svg
    viewBox="0 0 1440 120"
    preserveAspectRatio="none"
    className={className}
    style={{ transform: flip ? "scaleY(-1)" : undefined }}
    aria-hidden
  >
    <path
      fill="currentColor"
      d="M0,64L60,69.3C120,75,240,85,360,80C480,75,600,53,720,48C840,43,960,53,1080,64C1200,75,1320,85,1380,90.7L1440,96L1440,120L0,120Z"
    />
  </svg>
);

export const DotGrid = ({ className = "" }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <defs>
      <pattern id="dotgrid-pattern" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.4" fill="currentColor" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#dotgrid-pattern)" />
  </svg>
);

export const Squiggle = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 200 30" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path
      d="M2 15 Q 25 0, 50 15 T 100 15 T 150 15 T 200 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const Sparkle = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M12 0l2.4 8.4L22 12l-7.6 3.6L12 24l-2.4-8.4L2 12l7.6-3.6z" />
  </svg>
);

export const StarDoodle = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path
      d="M20 4 L23 17 L36 20 L23 23 L20 36 L17 23 L4 20 L17 17 Z"
      fill="currentColor"
    />
  </svg>
);

export const CircleStroke = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" strokeDasharray="6 8" />
  </svg>
);

export const ArrowDoodle = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 120 60" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path
      d="M5 30 Q 40 5, 80 30 T 115 30"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M105 22 L 117 30 L 105 38" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);
