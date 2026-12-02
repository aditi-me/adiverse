import React from 'react';

export default function HeroBanner() {

  return (
    <section className="relative w-full h-full overflow-hidden flex flex-col justify-end select-none">
      
      {/* Background Vertical Column Grid Lines (contained inside 1700px) */}
      <div className="absolute inset-0 grid grid-cols-6 sm:grid-cols-12 pointer-events-none z-0 border-x border-white/[0.04]">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="border-r border-white/[0.04] h-full" />
        ))}
      </div>

      {/* Main Content Area: vertically centered above mascot on phone/tablet, fluid bottom-left on desktop */}
      <div className="relative z-10 w-full flex-1 flex flex-col justify-center lg:justify-end px-6 sm:px-10 lg:px-12 pt-16 pb-[26vh] sm:pt-20 sm:pb-[28vh] lg:pt-[88px] lg:pb-[clamp(1.75rem,5vh,4rem)] pointer-events-none">
        
        {/* Left Portion: Fluid Headline & Bio scaled to fit both laptop heights and wide desktops cleanly */}
        <div className="w-full max-w-xl md:max-w-2xl lg:max-w-[52%] xl:max-w-[50%] space-y-2.5 sm:space-y-4 lg:space-y-[clamp(0.85rem,2.2vh,1.5rem)] pointer-events-auto">
          <h1 className="text-[28px] sm:text-5xl md:text-6xl lg:text-[clamp(2.5rem,min(5.2vw,8.2vh),5.8rem)] font-black text-paper tracking-[-0.035em] leading-[1.04] sm:leading-[0.98] lg:leading-[0.96]">
            Crafting digital experiences with code, curiosity, &amp; character.
          </h1>

          <p className="text-xs sm:text-base lg:text-[clamp(0.875rem,min(1.15vw,2vh),1.125rem)] text-paper/85 leading-[1.45] sm:leading-relaxed font-normal max-w-xl">
            Hi, I’m Aditi. I build fast, delightful, and interactive web applications with modern frontend engineering and playful micro-interactions. Zero database bloat, lightweight Jamstack architecture, and ready for instant hosting on Netlify or Vercel.
          </p>
        </div>

      </div>

      {/* Right Portion: Placeholder spacer for the 1700px container desktop layout */}
      <div className="hidden lg:block absolute right-0 bottom-0 z-10 w-[360px] sm:w-[460px] md:w-[560px] lg:w-[660px] xl:w-[740px] 2xl:w-[780px] max-w-[55vw] h-full pointer-events-none" />

    </section>
  );
}
