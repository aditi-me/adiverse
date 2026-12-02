import React from 'react';
import { ExternalLink } from 'lucide-react';
import bearPpfImg from '../images/Bear-PPF.png';
import repipe1Img from '../images/Repipe1.png';
import muselingImg from '../images/Museling.png';

export default function ProjectsSection({
  project1Ref,
  project2Ref,
  project3Ref,
  p1CardRef,
  p2CardRef,
  p3CardRef,
  onFeatureClick,
}) {
  return (
    <div id="projects" className="relative w-full bg-paper pt-[30px] pb-[40px] selection:bg-paper selection:text-ink">
      
      {/* ========================================================
          PROJECT 1: Bear PPF | Paint Protection Film Functional Works
          Theme: #080808 (Dark Obsidian) & #00B7BD (Electric Cyan)
          Mascot: RIGHT bottom | Content: LEFT side | Sticky Slab 1
      ======================================================== */}
      <section
        ref={project1Ref}
        id="project-bear-ppf"
        className="sticky top-[14px] sm:top-[18px] lg:top-[20px] z-10 w-[98%] mx-auto min-h-[85vh] pt-7 pb-[22vh] sm:pt-9 sm:pb-[24vh] lg:py-[clamp(1.25rem,3vh,2.5rem)] bg-[#080808] rounded-[32px] sm:rounded-[44px] lg:rounded-[52px] text-white flex items-center overflow-hidden border border-[#00B7BD]/30 shadow-[0_20px_60px_rgba(0,0,0,0.3)] selection:bg-[#00B7BD] selection:text-black"
      >
        {/* Subtle Background Circuit Grid */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
             style={{
               backgroundImage: `radial-gradient(#00B7BD 1px, transparent 1px)`,
               backgroundSize: '32px 32px'
             }}
        />

        <div className="relative w-full max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Portion: 7 Columns Project Showcase */}
            <div className="col-span-12 lg:col-span-7 flex flex-col space-y-4 sm:space-y-5 lg:space-y-[clamp(0.75rem,2vh,1.5rem)] z-10">
              
              {/* Badge & Number */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-[#00B7BD]/15 text-[#00B7BD] border border-[#00B7BD]/30">
                  Project 01 / 03
                </span>
                <span className="text-xs sm:text-sm font-mono text-[#00B7BD]/80 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00B7BD] animate-pulse" />
                  Paint Protection Film Functional Works
                </span>
              </div>

              {/* Title & Tagline */}
              <div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[clamp(2rem,min(3.5vw,5.2vh),3.75rem)] font-black tracking-tight text-white leading-[1.05]">
                  Bear PPF
                </h2>
                <p className="text-sm sm:text-lg lg:text-[clamp(0.9rem,min(1.25vw,2vh),1.25rem)] font-medium text-[#00B7BD] mt-1">
                  Automotive Paint Protection Film &bull; CRM-Driven Functional Platform
                </p>
              </div>

              {/* Real Project Screenshot Card */}
              <a
                ref={p1CardRef}
                href="https://bear-ppf.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="group block w-full lg:max-w-[min(100%,calc(44vh*1.94))] bg-[#111416] rounded-2xl border-2 border-[#00B7BD]/35 hover:border-[#00B7BD] shadow-[0_14px_44px_rgba(0,183,189,0.16)] overflow-hidden transition-all"
              >
                <div className="relative w-full aspect-[1853/955] overflow-hidden bg-[#090b0c]">
                  <img
                    src={bearPpfImg}
                    alt="Bear PPF live website showcase"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                </div>
              </a>

              {/* Tech Stack Pills & CTA */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap gap-2">
                  {['Zoho CRM REST API', 'Dynamic Web Forms', 'Automated Email Templates', 'Project Management', 'Global Timezone Coordination'].map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-md text-xs font-medium bg-[#13171a] text-slate-300 border border-white/10">
                      {tag}
                    </span>
                  ))}
                </div>

                <a
                  href="https://bear-ppf.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#00B7BD] text-black font-extrabold text-sm hover:bg-[#16d5dc] active:scale-95 transition-all shadow-[0_4px_20px_rgba(0,183,189,0.35)]"
                >
                  <span>Explore Bear PPF</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

            </div>

            {/* Right Portion: 5 Columns Reserved exclusively for Mascot stationed on the Right */}
            <div className="hidden lg:block lg:col-span-5 h-full pointer-events-none" />

          </div>
        </div>
      </section>

      {/* Scroll Runway between Bear PPF and overlapping Repipe1 slab */}
      <div className="h-[18vh]" aria-hidden="true" />

      {/* ========================================================
          PROJECT 2: Repipe1 | Full-Site Restructuring & Digital Transformation
          Theme: #276336 (Deep Forest Green) & #FFC000 (Amber Gold)
          Mascot: RIGHT bottom (same spot) | Content: LEFT side | Sticky Slab 2 (overlaps Bear PPF)
      ======================================================== */}
      <section
        ref={project2Ref}
        id="project-repipe1"
        className="sticky top-[34px] sm:top-[42px] lg:top-[48px] z-20 w-[98%] mx-auto min-h-[85vh] pt-7 pb-[22vh] sm:pt-9 sm:pb-[24vh] lg:py-[clamp(1.25rem,3vh,2.5rem)] bg-[#276336] rounded-[32px] sm:rounded-[44px] lg:rounded-[52px] text-white flex items-center overflow-hidden border border-[#FFC000]/30 shadow-[0_-18px_50px_rgba(0,0,0,0.45)] selection:bg-[#FFC000] selection:text-[#276336]"
      >
        {/* Subtle Background Lines */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
             style={{
               backgroundImage: `linear-gradient(to right, #FFC000 1px, transparent 1px), linear-gradient(to bottom, #FFC000 1px, transparent 1px)`,
               backgroundSize: '40px 40px'
             }}
        />

        <div className="relative w-full max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Portion: 7 Columns Project Showcase */}
            <div className="col-span-12 lg:col-span-7 flex flex-col space-y-4 sm:space-y-5 lg:space-y-[clamp(0.75rem,2vh,1.5rem)] z-10">
              
              {/* Badge & Number */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-[#FFC000]/20 text-[#FFC000] border border-[#FFC000]/40">
                  Project 02 / 03
                </span>
                <span className="text-xs sm:text-sm font-mono text-[#FFC000] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FFC000] animate-pulse" />
                  Full-Site Restructuring &bull; Digital Transformation
                </span>
              </div>

              {/* Title & Tagline */}
              <div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[clamp(2rem,min(3.5vw,5.2vh),3.75rem)] font-black tracking-tight text-white leading-[1.05]">
                  Repipe1
                </h2>
                <p className="text-sm sm:text-lg lg:text-[clamp(0.9rem,min(1.25vw,2vh),1.25rem)] font-medium text-[#FFC000] mt-1">
                  High-Performance Plumbing Enterprise &bull; Modular AI Architecture
                </p>
              </div>

              {/* Real Project Screenshot Card */}
              <a
                ref={p2CardRef}
                href="https://repipe1.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="group block w-full lg:max-w-[min(100%,calc(44vh*1.94))] bg-[#1b4a28] rounded-2xl border-2 border-[#FFC000]/35 hover:border-[#FFC000] shadow-[0_14px_44px_rgba(255,192,0,0.16)] overflow-hidden transition-all"
              >
                <div className="relative w-full aspect-[1853/955] overflow-hidden bg-[#12311b]">
                  <img
                    src={repipe1Img}
                    alt="Repipe1 live website showcase"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                </div>
              </a>

              {/* Tech Stack Pills & CTA */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap gap-2">
                  {['Frontend Restructuring', 'PageSpeed Insights', 'Technical SEO', 'Dynamic JavaScript', 'SQL Scalability', 'AI Component Architecture'].map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-md text-xs font-medium bg-[#1a4625] text-white border border-[#FFC000]/25">
                      {tag}
                    </span>
                  ))}
                </div>

                <a
                  href="https://repipe1.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFC000] text-black font-extrabold text-sm hover:bg-[#fed347] active:scale-95 transition-all shadow-[0_4px_20px_rgba(255,192,0,0.3)]"
                >
                  <span>Explore Repipe1</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

            </div>

            {/* Right Portion: 5 Columns Reserved exclusively for Mascot stationed on the Right */}
            <div className="hidden lg:block lg:col-span-5 h-full pointer-events-none" />

          </div>
        </div>
      </section>

      {/* Scroll Runway between Repipe1 and overlapping Museling slab */}
      <div className="h-[18vh]" aria-hidden="true" />

      {/* ========================================================
          PROJECT 3: Museling | Concert Ticket Booking CMS Website
          Theme: #ffcff3 (Soft Pink / Lilac) & #2b5b4b (Deep Pine Green)
          Mascot: RIGHT bottom (same spot) | Content: LEFT side | Sticky Slab 3 (overlaps Repipe1)
      ======================================================== */}
      <section
        ref={project3Ref}
        id="project-museling"
        className="sticky top-[54px] sm:top-[66px] lg:top-[76px] z-30 w-[98%] mx-auto min-h-[85vh] pt-7 pb-[22vh] sm:pt-9 sm:pb-[24vh] lg:py-[clamp(1.25rem,3vh,2.5rem)] bg-[#ffcff3] rounded-[32px] sm:rounded-[44px] lg:rounded-[52px] text-[#2b5b4b] flex items-center overflow-hidden border-2 border-[#2b5b4b]/25 shadow-[0_-18px_50px_rgba(0,0,0,0.38)] selection:bg-[#2b5b4b] selection:text-[#ffcff3]"
      >
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
             style={{
               backgroundImage: `radial-gradient(#2b5b4b 1.5px, transparent 1.5px)`,
               backgroundSize: '30px 30px'
             }}
        />

        <div className="relative w-full max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Portion: 7 Columns Project Showcase */}
            <div className="col-span-12 lg:col-span-7 flex flex-col space-y-4 sm:space-y-5 lg:space-y-[clamp(0.75rem,2vh,1.5rem)] z-10">
              
              {/* Badge & Number */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-[#2b5b4b]/15 text-[#2b5b4b] border border-[#2b5b4b]/30">
                  Project 03 / 03
                </span>
                <span className="text-xs sm:text-sm font-mono text-[#2b5b4b]/90 flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#2b5b4b] animate-pulse" />
                  Concert Ticket Booking CMS Website
                </span>
              </div>

              {/* Title & Tagline */}
              <div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[clamp(2rem,min(3.5vw,5.2vh),3.75rem)] font-black tracking-tight text-[#1b3d32] leading-[1.05]">
                  Museling
                </h2>
                <p className="text-sm sm:text-lg lg:text-[clamp(0.9rem,min(1.25vw,2vh),1.25rem)] font-bold text-[#2b5b4b] mt-1">
                  Live Concert Seating &bull; Custom WordPress CMS &bull; Dynamic Ticket Engine
                </p>
              </div>

              {/* Real Project Screenshot Card */}
              <a
                ref={p3CardRef}
                href="https://museling.co/"
                target="_blank"
                rel="noopener noreferrer"
                className="group block w-full lg:max-w-[min(100%,calc(44vh*1.94))] bg-[#ffffff] rounded-2xl border-[3px] border-[#2b5b4b] shadow-[6px_6px_0px_#2b5b4b] overflow-hidden transition-all"
              >
                <div className="relative w-full aspect-[1853/955] overflow-hidden bg-white">
                  <img
                    src={muselingImg}
                    alt="Museling live website showcase"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                </div>
              </a>

              {/* Tech Stack Pills & CTA */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap gap-2">
                  {['WordPress CMS', 'Custom PHP Engine', 'Custom Post Types (CPT)', 'Live Venue Maps', 'SMTP Integration', 'Hover Animations'].map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-md text-xs font-bold bg-[#ffffff] text-[#2b5b4b] border border-[#2b5b4b]/30 shadow-sm">
                      {tag}
                    </span>
                  ))}
                </div>

                <a
                  href="https://museling.co/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2b5b4b] text-[#ffcff3] font-black text-sm hover:bg-[#1b3d32] active:scale-95 transition-all shadow-[0_4px_16px_rgba(43,91,75,0.35)]"
                >
                  <span>Explore Museling</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

            </div>

            {/* Right Portion: 5 Columns Reserved exclusively for Mascot stationed on the Right */}
            <div className="hidden lg:block lg:col-span-5 h-full pointer-events-none" />

          </div>
        </div>
      </section>

      <div className="h-[14vh]" aria-hidden="true" />
    </div>
  );
}

