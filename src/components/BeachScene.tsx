import React from 'react';

interface BeachSceneProps {
  children: React.ReactNode;
}

export const BeachScene: React.FC<BeachSceneProps> = ({ children }) => {
  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col overflow-x-hidden bg-gradient-to-b from-[#38bdf8] via-[#bae6fd] to-[#fde68a]">
      {/* Bright Sky & Sun Backdrop */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[42vh] overflow-hidden" aria-hidden="true">
        {/* Warm smiling sun */}
        <div className="absolute top-6 right-6 h-16 w-16 rounded-full bg-gradient-to-br from-[#fef08a] to-[#facc15] shadow-[0_0_50px_rgba(253,224,71,0.75)] sm:top-8 sm:right-12 sm:h-24 sm:w-24" />

        {/* Soft puffy clouds */}
        <svg
          className="animate-cloud-drift absolute top-7 left-[6%] h-10 w-28 opacity-90 sm:h-12 sm:w-36"
          viewBox="0 0 140 50"
          fill="none"
        >
          <path
            d="M25 42 H112 C125 42 132 34 132 25 C132 16 123 10 112 12 C108 4 95 0 82 5 C74 0 60 2 54 11 C42 9 32 16 31 24 C19 23 10 29 10 35 C10 40 16 42 25 42 Z"
            fill="#ffffff"
          />
        </svg>
        <svg
          className="animate-cloud-drift absolute top-16 left-[52%] hidden h-9 w-28 opacity-80 sm:block"
          style={{ animationDelay: '-3.5s' }}
          viewBox="0 0 140 50"
          fill="none"
        >
          <path
            d="M25 42 H112 C125 42 132 34 132 25 C132 16 123 10 112 12 C108 4 95 0 82 5 C74 0 60 2 54 11 C42 9 32 16 31 24 C19 23 10 29 10 35 C10 40 16 42 25 42 Z"
            fill="#ffffff"
          />
        </svg>
      </div>

      {/* Ocean Horizon & Animated Waves */}
      <div className="pointer-events-none fixed inset-x-0 top-[26vh] bottom-0" aria-hidden="true">
        {/* Turquoise sea */}
        <div className="h-[18vh] w-full bg-gradient-to-b from-[#0ea5e9] via-[#14b8a6] to-[#5eead4]" />
        {/* Wet shoreline */}
        <div className="relative -mt-6 w-full overflow-hidden leading-none">
          <svg
            className="animate-wave-drift block h-10 w-[112%] -ml-[6%]"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
          >
            <path
              d="M0,45 C180,10 360,72 540,40 C720,8 900,72 1080,40 C1260,12 1380,55 1440,36 L1440,80 L0,80 Z"
              fill="#f8fafc"
              opacity="0.88"
            />
          </svg>
          <svg
            className="relative -mt-6 block h-10 w-full"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
          >
            <path
              d="M0,36 C240,70 480,12 720,42 C960,70 1200,14 1440,38 L1440,80 L0,80 Z"
              fill="#fde68a"
            />
          </svg>
        </div>

        {/* Warm golden sandy beach fill */}
        <div className="h-full w-full bg-gradient-to-b from-[#fde68a] via-[#fcd97a] to-[#f4bd5a]">
          {/* Subtle decorative shells & starfish tucked at outer corners */}
          <svg
            className="absolute bottom-6 left-5 hidden h-11 w-11 opacity-75 sm:block"
            viewBox="0 0 60 60"
            fill="none"
          >
            <path
              d="M30 4 L36 22 L55 22 L40 33 L46 51 L30 40 L14 51 L20 33 L5 22 L24 22 Z"
              fill="#fb7185"
              stroke="#be123c"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="30" cy="28" r="3" fill="#ffe4e6" />
          </svg>
          <svg
            className="absolute bottom-8 right-6 hidden h-10 w-12 opacity-75 sm:block"
            viewBox="0 0 64 52"
            fill="none"
          >
            <path
              d="M8 38 C8 16 20 8 32 8 C44 8 56 16 56 38 L46 44 L18 44 Z"
              fill="#fff1f2"
              stroke="#e11d48"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M32 8 L32 44 M21 14 L25 44 M43 14 L39 44" stroke="#fda4af" strokeWidth="2.2" />
          </svg>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-3 py-4 sm:px-6 sm:py-6">
        {children}
      </div>
    </div>
  );
};
