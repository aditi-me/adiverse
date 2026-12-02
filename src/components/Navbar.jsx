import React from 'react';

export default function Navbar({ onContactClick }) {
  return (
    <header className="absolute top-0 left-0 w-full z-20 pt-5 sm:pt-7 lg:pt-[clamp(1.25rem,3vh,2.25rem)] px-6 sm:px-10 lg:px-12 flex items-start justify-between pointer-events-auto">
      {/* Left: Brand Name & Title (matching reference) */}
      <div className="flex flex-col">
        <a 
          href="#" 
          className="text-xl sm:text-2xl font-bold tracking-tight text-paper hover:opacity-95 transition-opacity leading-tight"
        >
          Adiverse.
        </a>
        <span className="text-xs sm:text-sm font-normal text-paper/75 tracking-normal mt-0.5">
          Frontend developer
        </span>
      </div>

      {/* Right: Contact Me button (matching reference pill with arrow) */}
      <div>
        <a
          href="mailto:aditibiswas513@gmail.com"
          onClick={onContactClick}
          className="inline-flex items-center gap-1.5 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full bg-paper text-ink font-semibold text-xs sm:text-sm hover:bg-white shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <span>Contact me</span>
          <span className="text-xs font-bold leading-none">↓</span>
        </a>
      </div>
    </header>
  );
}
