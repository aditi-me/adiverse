import React, { useEffect, useRef, useState, useMemo, forwardRef, useImperativeHandle } from 'react';

const PARAGRAPHS = [
  "I am a frontend developer passionate about crafting responsive, delightful, and interactive web applications with character. For the past two years, I have been building digital interfaces that feel alive, combining solid software engineering with thoughtful design and playful micro-interactions.",
  "Specializing in modern React, Tailwind CSS, and Three.js 3D graphics, I engineer intuitive experiences focused on fluid motion, clean performance, and crisp typography. Every detail is crafted to ensure each digital space is engaging, accessible, and responsive across every screen.",
];

export const AboutSection = forwardRef(function AboutSection({ onProgressUpdate }, ref) {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useImperativeHandle(ref, () => sectionRef.current);

  // Pre-tokenize words with global indices
  const { parsedParagraphs, totalWords } = useMemo(() => {
    let counter = 0;
    const parsed = PARAGRAPHS.map((paragraph, pIdx) => {
      const words = paragraph.split(' ');
      return words.map((word) => ({
        word,
        globalIdx: counter++,
        paragraphIdx: pIdx,
      }));
    });
    return { parsedParagraphs: parsed, totalWords: counter };
  }, []);

  useEffect(() => {
    let animFrame = null;

    const handleScroll = () => {
      if (animFrame) return;
      animFrame = requestAnimationFrame(() => {
        animFrame = null;
        if (!sectionRef.current) return;
        const rect = sectionRef.current.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        if (scrollable <= 0) return;

        const scrolled = -rect.top;
        const currentProgress = Math.max(0, Math.min(1, scrolled / scrollable));
        setProgress(currentProgress);

        const activeParagraphIdx = Math.min(
          PARAGRAPHS.length - 1,
          Math.floor(currentProgress * PARAGRAPHS.length)
        );

        const isFirstParagraphFull = currentProgress >= (parsedParagraphs[0].length - 1) / (totalWords - 1);
        const p2StartThreshold = (parsedParagraphs[0].length + 0.3) / totalWords;
        const isSecondParagraphStarted = currentProgress >= p2StartThreshold;

        if (onProgressUpdate) {
          onProgressUpdate(currentProgress, activeParagraphIdx, isFirstParagraphFull, rect, isSecondParagraphStarted);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [onProgressUpdate]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full bg-paper text-ink selection:bg-ink selection:text-paper py-[50px]"
      style={{ height: '260vh' }}
    >
      {/* Sticky Fullscreen Viewport with 50px top and bottom padding */}
      <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden py-[50px]">
        {/* 1700px Centered Desktop Boundary */}
        <div className="relative w-full max-w-[1700px] h-full mx-auto px-6 sm:px-10 lg:px-12 py-[50px] flex items-center">
          
          {/* 12-Column Responsive Grid Lines (Subtle retro borders) */}
          <div className="absolute inset-0 grid grid-cols-12 pointer-events-none z-0">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-full border-x border-black/[0.04]" />
            ))}
          </div>

          {/* Grid Layout: Left 5 columns reserved for Mascot, Right 7 columns for text lines */}
          <div className="grid grid-cols-12 gap-4 w-full h-full items-center relative z-10">
            
            {/* Left Portion: Reserved space for the Left-docked Mascot */}
            <div className="hidden lg:block lg:col-span-5 h-full pointer-events-none" />

            {/* Right Portion: The 2 Editorial Paragraphs with fluid spacing so all laptop heights stay balanced */}
            <div className="col-span-12 lg:col-span-7 flex flex-col justify-center pt-4 pb-[24vh] sm:pb-[26vh] lg:py-[50px] space-y-4 sm:space-y-6 lg:space-y-[clamp(1rem,3vh,2.5rem)] pl-0 lg:pl-6 xl:pl-10 pointer-events-auto">
              
              {/* Section Sub-heading / Tag */}
              <div className="flex items-center gap-2 mb-0.5 sm:mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-retroAccent inline-block" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-black/50">
                  About Me / Craft &amp; Vision
                </span>
              </div>

              {/* The 2 Paragraphs with Word-by-Word Scroll Color Reveal */}
              {parsedParagraphs.map((paragraphWords, pIdx) => {
                const isParagraphActive =
                  Math.min(PARAGRAPHS.length - 1, Math.floor(progress * PARAGRAPHS.length)) === pIdx;

                return (
                  <p
                    key={pIdx}
                    className={`text-[17px] sm:text-2xl md:text-3xl lg:text-[clamp(1.25rem,min(2.1vw,3.4vh),2.25rem)] leading-[1.35] lg:leading-[1.32] tracking-[-0.02em] transition-all duration-300 ${
                      isParagraphActive ? 'scale-[1.006]' : 'scale-100'
                    }`}
                  >
                    {paragraphWords.map((item) => {
                      const threshold = (item.globalIdx + 0.3) / totalWords;
                      const isWordActive = progress >= threshold;

                      return (
                        <span
                          key={item.globalIdx}
                          className={`inline-block mr-[0.24em] transition-colors duration-200 select-none ${
                            isWordActive
                              ? 'text-ink font-black opacity-100'
                              : 'text-[#9c9c98] font-bold opacity-35'
                          }`}
                        >
                          {item.word}
                        </span>
                      );
                    })}
                  </p>
                );
              })}

            </div>

          </div>

        </div>
      </div>
    </section>
  );
});

export default AboutSection;

