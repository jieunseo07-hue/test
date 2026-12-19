import { useState } from 'react';

interface GamjadoriMarkProps {
  className?: string;
}

const MASCOT_SRC = '/src/assets/images/gamjadori_mascot_1797643590546.jpg';

export function GamjadoriMark({ className = 'w-24 h-24' }: GamjadoriMarkProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (imageFailed) {
    return (
      <div
        className={`${className} flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 96 96" className="w-full h-full" fill="none">
          <path
            d="M48 28 C48 22, 42 18, 38 20 C38 25, 42 28, 48 28 Z"
            fill="#8CA36A"
            stroke="#2B2924"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M48 28 C49 22, 54 18, 59 20 C58 25, 54 28, 48 28 Z"
            fill="#A1B67D"
            stroke="#2B2924"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M48 33 V27"
            stroke="#2B2924"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle
            cx="48"
            cy="55"
            r="22"
            fill="#E0BA6A"
            stroke="#2B2924"
            strokeWidth="2.4"
          />
          <circle cx="40.5" cy="53" r="2.2" fill="#2B2924" />
          <circle cx="55.5" cy="53" r="2.2" fill="#2B2924" />
          <path
            d="M44 58.5 C46 61, 50 61, 52 58.5"
            stroke="#2B2924"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M42 76 V82 H39 M54 76 V82 H57"
            stroke="#2B2924"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`${className} overflow-hidden rounded-full shrink-0 flex items-center justify-center`}>
      <img
        src={MASCOT_SRC}
        alt="감자도리 일러스트"
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className="w-full h-full object-cover scale-[1.85] mix-blend-multiply select-none pointer-events-none"
      />
    </div>
  );
}
