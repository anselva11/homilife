import { Link } from 'react-router-dom';
import officialLogo from '../../assets/logo.png';

/**
 * HOMILIFE Brand Logo
 * - variant="dark" uses the official provided brand banner asset seamlessly on dark/navy surfaces.
 * - variant="light" renders the exact HOMILIFE geometric emblem + dark-navy wordmark for clean white headers.
 */
export function BrandLogo({ variant = 'light', className = '', linkTo = '/' }) {
  const content =
    variant === 'dark' ? (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <div className="overflow-hidden rounded-lg bg-black px-2 py-1">
          <img
            src={officialLogo}
            alt="HOMILIFE"
            className="h-8 w-auto object-contain"
          />
        </div>
      </div>
    ) : (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <svg
          width="38"
          height="32"
          viewBox="0 0 48 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <defs>
            <linearGradient id="homilifeWarm" x1="2" y1="36" x2="26" y2="10" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFD400" />
              <stop offset="55%" stopColor="#FF7A00" />
              <stop offset="100%" stopColor="#FF2E7E" />
            </linearGradient>
            <linearGradient id="homilifeCool" x1="16" y1="32" x2="44" y2="6" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2639F5" />
              <stop offset="100%" stopColor="#13B8FF" />
            </linearGradient>
          </defs>
          {/* Left diagonal warm pill */}
          <rect
            x="4"
            y="26"
            width="28"
            height="11"
            rx="5.5"
            transform="rotate(-42 4 26)"
            fill="url(#homilifeWarm)"
          />
          {/* Right diagonal cool blue pill */}
          <rect
            x="16"
            y="30"
            width="30"
            height="12"
            rx="6"
            transform="rotate(-42 16 30)"
            fill="url(#homilifeCool)"
            fillOpacity="0.92"
          />
        </svg>
        <div className="flex flex-col leading-none">
          <span className="text-xl font-extrabold tracking-tight text-navy">
            HOMI<span className="text-brand-primary">LIFE</span>
          </span>
        </div>
      </div>
    );

  if (!linkTo) return content;

  return (
    <Link to={linkTo} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
