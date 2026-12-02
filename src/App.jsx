import React, { useRef, useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import AboutSection from './components/AboutSection';
import ProjectsSection from './components/ProjectsSection';
import Footer from './components/Footer';
import AditiMascot from './components/AditiMascot';

const LINE_TARGET_Y = [0.20, -0.16];

// The sentences spoken by the mascot in the About section (split across 2 bubbles during paragraph 1 and paragraph 2)
const ABOUT_SENTENCES = [
  "I am working as a <b>frontend developer</b> for <b>2 years</b>.",
  "I am slowly learning <b>React</b> with <b>TypeScript</b> and <b>Three.js</b>.",
];

// The sentences spoken by the mascot for each project (drawn directly from user description)
const PROJECT_SENTENCES = {
  p1: [
    "Worked on <b>Bear PPF</b> across time zones that ensured clear, real-time communication as both PM and developer.",
    "I led client discussions while coordinating developmental sprints with developers across different countries.",
    "Engineered core functional forms connected directly to their <b>Zoho CRM</b> to query products dynamically.",
    "Handled CRM-backed form submissions with automated approval routing and custom email templates.",
  ],
  p2: [
    "Led the frontend team in restructuring <b>Repipe1's</b> complex website alongside the PM for seamless client alignment.",
    "Optimized performance using <b>PageSpeed Insights</b>, and implemented structured SEO strategies (meta tags & JSON-LD).",
    "Handled extensive JavaScript for dynamic features, applied SQL management, and maintained clean code for scalability.",
    "Architected an <b>AI-assisted architecture</b> emphasizing rapid deployment, automation, and reusable components.",
  ],
  p3: [
    "Architected and developed a custom <b>WordPress/PHP CMS booking platform</b> from requirements through deployment.",
    "Built custom PHP functionality, <b>Custom Post Types (CPT)</b>, secure SMTP email integration, and live maps.",
    "Worked directly with the client to understand requirements, explain technical solutions, and provide project updates.",
    "Implemented interactive hover-based animations and dynamic JavaScript features to elevate the user experience.",
  ],
};

// Transition announcements spoken by the mascot when she begins to move to the next project
const PROJECT_NEXT_ANNOUNCEMENTS = {
  p1: 'Let’s move to Repipe1!',
  p2: 'Let’s move to Museling!',
  p3: 'Let’s move to get in touch!',
};

const getMascotWidthForViewport = (w, h) => {
  if (w < 640) return Math.round(Math.min(w * 0.72, h * 0.36, 300));
  if (w < 1024) return Math.round(Math.min(w * 0.48, h * 0.42, 460));
  // Desktop & laptops: scale by both viewport width AND height so smaller-resolution laptops don't clip vertically
  return Math.round(Math.max(360, Math.min(w * 0.44, h * 0.74, 720)));
};

const getInitialLayout = () => {
  if (typeof window === 'undefined') return { x: 0, width: 720 };
  const w = window.innerWidth;
  const h = window.innerHeight;
  const mw = getMascotWidthForViewport(w, h);
  return {
    x: Math.max(0, w - mw),
    width: mw,
  };
};

function App() {
  const mascotRef = useRef(null);
  const heroRef = useRef(null);
  const aboutRef = useRef(null);
  const project1Ref = useRef(null);
  const project2Ref = useRef(null);
  const project3Ref = useRef(null);
  const p1CardRef = useRef(null);
  const p2CardRef = useRef(null);
  const p3CardRef = useRef(null);
  const footerRef = useRef(null);

  const [mascotX, setMascotX] = useState(() => getInitialLayout().x);
  const [mascotY, setMascotY] = useState(0);
  const [mascotWidth, setMascotWidth] = useState(() => getInitialLayout().width);
  const [mascotAlign, setMascotAlign] = useState('right');

  const activeSentenceIdxRef = useRef(0);
  const scrollStateRef = useRef('banner');
  const currentSpeechRef = useRef('');
  const currentHideBubbleRef = useRef(false);
  const aboutProgressRef = useRef(0);
  const isFirstParagraphFullRef = useRef(false);
  const isSecondParagraphStartedRef = useRef(false);
  const aboutPointStartTimeRef = useRef(null);
  const isScrollingRef = useRef(false);
  const scrollStopTimerRef = useRef(null);
  const speakingTimerRef = useRef(null);
  const autoAdvanceTimerRef = useRef(null);
  const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const scrollDirectionRef = useRef('down'); // 'down' | 'up'

  // About sentence sequencer state: tracks sentence index (0 or 1), start time, and timer advance
  const aboutSentenceStateRef = useRef({
    sentenceIdx: 0,
    startTime: Date.now(),
    timerAdvanced: false,
  });

  // Discrete project statement indices: tracks active statement index (0..3) for each project
  const projectSentenceIndicesRef = useRef({
    p1: 0,
    p2: 0,
    p3: 0,
  });

  // Tracks whether all sentences for each project have completed explaining
  const projectCompletedRef = useRef({
    p1: false,
    p2: false,
    p3: false,
  });

  // Sentence sequencer state: tracks active project and whether its image is in the middle of the screen
  const projectSentenceStateRef = useRef({
    activeProject: null, // 'p1' | 'p2' | 'p3' | null
    isCardCentered: false,
  });

  const handleContactClick = () => {
    scrollDirectionRef.current = 'down';
    if (footerRef.current) {
      footerRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    if (mascotRef.current) {
      mascotRef.current.playTrick('wave');
    }
  };

  // Stops mascot talking immediately when user scrolls upwards
  const silenceForUpwardScroll = useCallback(() => {
    scrollDirectionRef.current = 'up';
    if (speakingTimerRef.current) {
      clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    projectSentenceStateRef.current.activeProject = null;
    projectCompletedRef.current.p1 = false;
    projectCompletedRef.current.p2 = false;
    projectCompletedRef.current.p3 = false;
    projectSentenceIndicesRef.current.p1 = 0;
    projectSentenceIndicesRef.current.p2 = 0;
    projectSentenceIndicesRef.current.p3 = 0;
  }, []);

  // Marks a project finished and announces the next overlapping slab while mascot stays at right bottom
  const announceProjectComplete = useCallback((proj) => {
    projectCompletedRef.current[proj] = true;
    const nextSpeech = PROJECT_NEXT_ANNOUNCEMENTS[proj];
    if (nextSpeech) {
      currentSpeechRef.current = nextSpeech;
      if (mascotRef.current) {
        const nextPose = proj === 'p3' ? 'wave' : 'pointLeft';
        mascotRef.current.setPose(nextPose, {
          speech: nextSpeech,
          hideBubble: false,
          isSpeaking: true,
        });
      }
    }
  }, []);

  // Displays a project sentence with 3D pose, viseme mouth flutter, and schedules auto-advance
  // when the user is not scrolling (10 seconds per bubble so people can read the texts)
  const displayProjectSentence = useCallback((proj, idx) => {
    const sentences = PROJECT_SENTENCES[proj];
    if (!sentences || idx < 0 || idx >= sentences.length) return;

    projectSentenceIndicesRef.current[proj] = idx;
    const nextSpeech = sentences[idx];
    currentSpeechRef.current = nextSpeech;

    // Mascot remains stationed at the right bottom for all project slabs, pointing left at the active slab
    const pose = 'pointLeft';
    if (mascotRef.current) {
      mascotRef.current.setPose(pose, {
        speech: nextSpeech,
        hideBubble: false,
        isSpeaking: true,
      });

      // Viseme flutter for ~3.5s, then friendly smile while bubble remains open for full 10s
      if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = setTimeout(() => {
        if (mascotRef.current && projectSentenceStateRef.current.activeProject === proj) {
          mascotRef.current.setPose(pose, {
            speech: nextSpeech,
            hideBubble: false,
            isSpeaking: false,
          });
        }
      }, 3500);
    }

    // Clear any pending auto-advance timer
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    if (idx < sentences.length - 1) {
      // Until all sentences of the project are given, user cannot reach next project!
      projectCompletedRef.current[proj] = false;

      // When the user is NOT scrolling, show for 10 seconds then show next bubble so people can read the texts!
      autoAdvanceTimerRef.current = setTimeout(() => {
        if (projectSentenceStateRef.current.activeProject === proj) {
          const current = projectSentenceIndicesRef.current[proj] ?? 0;
          if (current < sentences.length - 1) {
            displayProjectSentence(proj, current + 1);
          }
        }
      }, 10000);
    } else {
      // Reached the final bubble (idx 3)! All information has been shown.
      // After showing the final bubble for 10s when user is not scrolling,
      // announce the transition to the next overlapping slab!
      autoAdvanceTimerRef.current = setTimeout(() => {
        if (projectSentenceStateRef.current.activeProject === proj) {
          announceProjectComplete(proj);
        }
      }, 10000);
    }
  }, [announceProjectComplete]);

  const advanceProjectSentence = useCallback((dir) => {
    const activeProj = projectSentenceStateRef.current.activeProject;
    if (!activeProj) return false;

    const sentences = PROJECT_SENTENCES[activeProj];
    if (!sentences) return false;

    const currentIdx = projectSentenceIndicesRef.current[activeProj] ?? 0;
    let nextIdx = currentIdx;

    if (dir > 0) {
      if (currentIdx < sentences.length - 1) {
        nextIdx = currentIdx + 1;
      } else {
        // Already on the final bubble (idx 3)! All information has been given.
        announceProjectComplete(activeProj);
        return false;
      }
    } else if (dir < 0) {
      if (currentIdx > 0) {
        nextIdx = currentIdx - 1;
      } else {
        return false;
      }
    }

    if (nextIdx !== currentIdx) {
      displayProjectSentence(activeProj, nextIdx);
      return true;
    }
    return false;
  }, [announceProjectComplete, displayProjectSentence]);

  const handleFeatureClick = useCallback((featureKey) => {
    if (!mascotRef.current) return;
    const QUIPS_MAP = {
      'bear-crm': 'Integrated <b>Zoho CRM REST APIs</b> with real-time product catalogs & form validations!',
      'bear-approvals': 'Configured multi-step <b>automated approval logic</b> before order fulfillment!',
      'bear-emails': 'Automated <b>transactional email templates</b> dispatched upon CRM approval events!',
      'repipe-speed': 'Achieved <b>98/100 Core Web Vitals</b> on PageSpeed Insights via code-splitting!',
      'repipe-seo': 'Implemented <b>JSON-LD structured schemas</b> & meta tags for top Google rankings!',
      'repipe-ai': 'Engineered reusable UI components and <b>AI-assisted backend automation</b>!',
      'museling-cms': 'Engineered custom <b>WordPress architecture</b>, PHP controllers, and Custom Post Types!',
      'museling-maps': 'Built interactive <b>live venue seat maps</b> with real-time booking feedback!',
      'museling-smtp': 'Integrated authenticated <b>SMTP mailers</b> alongside dynamic hover animations!',
    };
    if (QUIPS_MAP[featureKey]) {
      currentSpeechRef.current = QUIPS_MAP[featureKey];
      mascotRef.current.setGreeting(QUIPS_MAP[featureKey]);
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    }
  }, []);

  // Recalculate mascot position and layout metrics across all sections on scroll and resize
  const updateLayout = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Device-aware mascot width (considers both viewport width and height for smaller-resolution laptops)
    const mw = getMascotWidthForViewport(w, h);

    setMascotWidth(mw);

    // Mascot has no container: floats freely across the entire viewport width, above all
    // Right anchor (Hero, Project 1, Project 3)
    const xRight = Math.max(0, w - mw);
    // Left anchor (About, Project 2)
    const xLeft = 0;

    // Get section rectangles
    const aboutRect = aboutRef.current?.getBoundingClientRect();
    const p1Rect = project1Ref.current?.getBoundingClientRect();
    const p2Rect = project2Ref.current?.getBoundingClientRect();
    const p3Rect = project3Ref.current?.getBoundingClientRect();
    const footerRect = footerRef.current?.getBoundingClientRect();

    let targetX = xRight;
    let targetAlign = 'right';
    let targetState = 'banner';
    let targetPose = null;
    let targetSpeech = undefined;
    let targetHideBubble = false;

    const mid = h * 0.5;

    // Card Rectangles for checking when mockup images reach the middle of the screen
    const p1CardRect = p1CardRef.current?.getBoundingClientRect();
    const p2CardRect = p2CardRef.current?.getBoundingClientRect();
    const p3CardRect = p3CardRef.current?.getBoundingClientRect();

    // Start explaining each sticky project slab once it has overlapped cleanly into its pinned top offset
    const p1StickyTop = w < 640 ? 14 : w < 1024 ? 18 : 20;
    const p2StickyTop = w < 640 ? 34 : w < 1024 ? 42 : 48;
    const p3StickyTop = w < 640 ? 54 : w < 1024 ? 66 : 76;

    const isP1CardCentered = p1Rect
      ? (p1Rect.top <= p1StickyTop + 14 && p1Rect.bottom >= mid)
      : false;

    const isP2CardCentered = p2Rect
      ? (p2Rect.top <= p2StickyTop + 14 && p2Rect.bottom >= mid)
      : false;

    const isP3CardCentered = p3Rect
      ? (p3Rect.top <= p3StickyTop + 14 && p3Rect.bottom >= mid)
      : false;

    // Track scroll direction reliably across multiple callbacks per frame
    const scrollY = window.scrollY;
    if (scrollY < lastScrollYRef.current - 0.5) {
      scrollDirectionRef.current = 'up';
    } else if (scrollY > lastScrollYRef.current + 0.5) {
      scrollDirectionRef.current = 'down';
    }
    lastScrollYRef.current = scrollY;
    const isScrollingUp = scrollDirectionRef.current === 'up';

    // Helper for smooth cubic Hermite easing
    const smoothTransition = (val, start, end) => {
      const p = Math.max(0, Math.min(1, (val - start) / (end - start)));
      return p * p * (3 - 2 * p);
    };

    // SECTION 1: HERO -> ABOUT
    if (!aboutRect || aboutRect.top > mid) {
      projectSentenceStateRef.current.activeProject = null;
      aboutPointStartTimeRef.current = null;
      aboutSentenceStateRef.current = {
        sentenceIdx: 0,
        startTime: Date.now(),
        timerAdvanced: false,
      };
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
      // Reset all project states if scrolled up into Hero
      projectCompletedRef.current.p1 = false;
      projectCompletedRef.current.p2 = false;
      projectCompletedRef.current.p3 = false;
      projectSentenceIndicesRef.current.p1 = 0;
      projectSentenceIndicesRef.current.p2 = 0;
      projectSentenceIndicesRef.current.p3 = 0;

      if (aboutRect && aboutRect.top < h) {
        // Gliding from Hero to About (xRight -> xLeft)
        const t = smoothTransition(aboutRect.top, h, mid);
        targetX = xRight * (1 - t) + xLeft * t;
        targetAlign = t < 0.5 ? 'right' : 'left';
        if (isScrollingUp) {
          targetState = 'bannerUp';
          targetPose = null;
          targetSpeech = '';
          targetHideBubble = true;
        } else {
          targetState = t < 0.5 ? 'travelLeft' : 'aboutIdle';
          targetPose = t < 0.5 ? 'travelLeft' : null;
          targetSpeech = t < 0.5 ? 'Let me show you my craft and work!' : '';
          targetHideBubble = t >= 0.5;
        }
      } else {
        // Pure Hero Banner: Mascot stationed on Right, tracking cursor
        targetX = xRight;
        targetAlign = 'right';
        targetState = isScrollingUp ? 'bannerUp' : 'banner';
        targetPose = null;
        targetSpeech = '';
        targetHideBubble = isScrollingUp;
      }
    }
    // SECTION 2: ABOUT -> PROJECT 1 (Bear PPF)
    else if (!p1Rect || p1Rect.top > mid) {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
      // Reset all project states if back in About
      projectSentenceStateRef.current.activeProject = null;
      projectCompletedRef.current.p1 = false;
      projectCompletedRef.current.p2 = false;
      projectCompletedRef.current.p3 = false;
      projectSentenceIndicesRef.current.p1 = 0;
      projectSentenceIndicesRef.current.p2 = 0;
      projectSentenceIndicesRef.current.p3 = 0;

      if (p1Rect && p1Rect.top < h) {
        // Gliding from About to Project 1 (xLeft -> xRight)
        aboutPointStartTimeRef.current = null;
        const t = smoothTransition(p1Rect.top, h, mid);
        targetX = xLeft * (1 - t) + xRight * t;
        targetAlign = t < 0.5 ? 'left' : 'right';
        if (isScrollingUp) {
          targetState = 'aboutUp';
          targetPose = null;
          targetSpeech = '';
          targetHideBubble = true;
        } else {
          targetState = t < 0.6 ? 'travelToP1' : 'p1Approaching';
          targetPose = t < 0.6 ? 'travelRight' : 'pointLeft';
          targetSpeech = 'now let me show you the projects I worked on';
          targetHideBubble = false;
        }
      } else {
        // Pure About section: Mascot stationed on Left
        targetX = xLeft;
        targetAlign = 'left';

        const progress = aboutProgressRef.current;
        // The first letters/word of the first paragraph starts colour changing when progress >= 0.004
        const hasColorChangeStarted = progress >= 0.004;
        const isActivelyScrolling = isScrollingRef.current;

        if (!isScrollingUp && hasColorChangeStarted && isActivelyScrolling) {
          // While user is actively scrolling down: Points her left hand towards the paragraphs and speaks!
          targetState = 'aboutPointing';
          targetPose = 'point';
          targetHideBubble = false;

          // Bubble 1 shows during the first paragraph.
          // Bubble 2 ("I am slowly learning react with typescript and three js")
          // shows when the second paragraph starts colour changing!
          const sIdx = isSecondParagraphStartedRef.current ? 1 : 0;

          targetSpeech = ABOUT_SENTENCES[sIdx];
        } else {
          // When user stops scrolling, scrolls upwards, or before words start color changing:
          // Mascot stops speaking/presenting, lowers her arm, and looks at the user!
          targetState = isScrollingUp ? 'aboutUp' : 'aboutIdle';
          targetPose = null;
          targetSpeech = '';
          targetHideBubble = true;
        }
      }
    }
    // SECTION 3, 4, 5 while scrolling UPWARDS: Slabs move down smoothly and mascot won't talk!
    else if (isScrollingUp) {
      if (speakingTimerRef.current) {
        clearTimeout(speakingTimerRef.current);
        speakingTimerRef.current = null;
      }
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
      projectSentenceStateRef.current.activeProject = null;
      projectCompletedRef.current.p1 = false;
      projectCompletedRef.current.p2 = false;
      projectCompletedRef.current.p3 = false;
      projectSentenceIndicesRef.current.p1 = 0;
      projectSentenceIndicesRef.current.p2 = 0;
      projectSentenceIndicesRef.current.p3 = 0;

      targetX = xRight;
      targetAlign = 'right';
      targetState = 'projectsUpSilent';
      targetPose = null;
      targetSpeech = '';
      targetHideBubble = true;
    }
    // SECTION 3: PROJECT 1 (Bear PPF) -> Overlapping PROJECT 2 (Repipe1)
    else if (!p2Rect || p2Rect.top > mid) {
      projectCompletedRef.current.p2 = false;
      projectCompletedRef.current.p3 = false;
      projectSentenceIndicesRef.current.p2 = 0;
      projectSentenceIndicesRef.current.p3 = 0;

      // Reset p1 state if scrolling back up from Repipe1 / later slabs or above Bear PPF card
      if (
        isScrollingUp &&
        (scrollStateRef.current === 'p2' ||
          scrollStateRef.current === 'p2Approaching' ||
          scrollStateRef.current === 'p2Complete' ||
          scrollStateRef.current === 'p3' ||
          scrollStateRef.current === 'p3Approaching' ||
          scrollStateRef.current === 'footer' ||
          (p1CardRect && p1CardRect.bottom < mid))
      ) {
        projectCompletedRef.current.p1 = false;
        projectSentenceIndicesRef.current.p1 = 0;
      }

      const p1Completed = projectCompletedRef.current.p1;

      // Mascot stays fixed at the right bottom across all overlapping project slabs
      targetX = xRight;
      targetAlign = 'right';

      if (p1Completed) {
        // Project 1 explanation is COMPLETE: Repipe1 slab slides up to overlap Bear PPF
        // while mascot stays in place at the right bottom!
        targetState = p2Rect && p2Rect.top < h ? 'p2Approaching' : 'p1Complete';
        targetPose = 'pointLeft';
        targetSpeech = PROJECT_NEXT_ANNOUNCEMENTS.p1;
        targetHideBubble = false;
        projectSentenceStateRef.current.activeProject = null;
      } else {
        // Pure Project 1 (Bear PPF): Mascot stationed at Right Bottom, pointing left at Bear PPF
        const isP1Active = isP1CardCentered || projectSentenceStateRef.current.activeProject === 'p1';

        if (isP1Active) {
          // Mascot starts explaining the project AFTER the image comes into the middle of the screen
          if (projectSentenceStateRef.current.activeProject !== 'p1') {
            projectSentenceStateRef.current.activeProject = 'p1';
            projectSentenceIndicesRef.current.p1 = 0;
            displayProjectSentence('p1', 0);
          }
          targetState = 'p1';
          targetPose = 'pointLeft';
          const sIdx = projectSentenceIndicesRef.current.p1;
          targetSpeech = PROJECT_SENTENCES.p1[sIdx];
          targetHideBubble = false;
        } else {
          // Bear PPF image has NOT yet reached the middle of the screen
          if (projectSentenceStateRef.current.activeProject === 'p1') {
            if (autoAdvanceTimerRef.current) {
              clearTimeout(autoAdvanceTimerRef.current);
              autoAdvanceTimerRef.current = null;
            }
          }
          projectSentenceStateRef.current.activeProject = null;
          targetState = 'p1Approaching';
          targetPose = 'pointLeft';
          targetSpeech = 'now let me show you the projects I worked on';
          targetHideBubble = false;
        }
      }
    }
    // SECTION 4: PROJECT 2 (Repipe1 overlapping Bear PPF) -> Overlapping PROJECT 3 (Museling)
    else if (!p3Rect || p3Rect.top > mid) {
      projectCompletedRef.current.p3 = false;
      projectSentenceIndicesRef.current.p3 = 0;

      // Reset p2 state if scrolling back up from Museling / Footer or above Repipe1 card
      if (
        isScrollingUp &&
        (scrollStateRef.current === 'p3' ||
          scrollStateRef.current === 'p3Approaching' ||
          scrollStateRef.current === 'footer' ||
          (p2CardRect && p2CardRect.bottom < mid))
      ) {
        projectCompletedRef.current.p2 = false;
        projectSentenceIndicesRef.current.p2 = 0;
      }

      const p2Completed = projectCompletedRef.current.p2;

      // Mascot stays in the same place at the right bottom!
      targetX = xRight;
      targetAlign = 'right';

      if (p2Completed) {
        // Project 2 explanation is COMPLETE: Museling slab slides up to overlap Repipe1
        // while mascot stays in place at the right bottom!
        targetState = p3Rect && p3Rect.top < h ? 'p3Approaching' : 'p2Complete';
        targetPose = 'pointLeft';
        targetSpeech = PROJECT_NEXT_ANNOUNCEMENTS.p2;
        targetHideBubble = false;
        projectSentenceStateRef.current.activeProject = null;
      } else {
        // Pure Project 2 (Repipe1): Mascot stays at Right Bottom, pointing left at Repipe1
        const isP2Active = isP2CardCentered || projectSentenceStateRef.current.activeProject === 'p2';

        if (isP2Active) {
          // Mascot starts explaining the project AFTER the image comes into the middle of the screen
          if (projectSentenceStateRef.current.activeProject !== 'p2') {
            projectSentenceStateRef.current.activeProject = 'p2';
            projectSentenceIndicesRef.current.p2 = 0;
            displayProjectSentence('p2', 0);
          }
          targetState = 'p2';
          targetPose = 'pointLeft';
          const sIdx = projectSentenceIndicesRef.current.p2;
          targetSpeech = PROJECT_SENTENCES.p2[sIdx];
          targetHideBubble = false;
        } else {
          // Repipe1 image has NOT yet reached the middle of the screen
          if (projectSentenceStateRef.current.activeProject === 'p2') {
            if (autoAdvanceTimerRef.current) {
              clearTimeout(autoAdvanceTimerRef.current);
              autoAdvanceTimerRef.current = null;
            }
          }
          projectSentenceStateRef.current.activeProject = null;
          targetState = 'p2Approaching';
          targetPose = 'pointLeft';
          targetSpeech = PROJECT_NEXT_ANNOUNCEMENTS.p1;
          targetHideBubble = false;
        }
      }
    }
    // SECTION 5: PROJECT 3 (Museling overlapping Repipe1) & FOOTER
    else {
      // Reset p3 state if scrolling back up from Footer or above Project 3 card
      if (
        isScrollingUp &&
        (scrollStateRef.current === 'footer' ||
          (p3CardRect && p3CardRect.bottom < mid))
      ) {
        projectCompletedRef.current.p3 = false;
        projectSentenceIndicesRef.current.p3 = 0;
      }

      const p3Completed = projectCompletedRef.current.p3;
      const isInFooter = footerRect && footerRect.top <= mid;

      // Mascot stays in the same place at the right bottom!
      targetX = xRight;
      targetAlign = 'right';

      if (p3Completed || isInFooter) {
        // Project 3 explanation is COMPLETE or user scrolled into Footer / Contact section!
        // Mascot announces wrap up / get in touch and stations gracefully on the right of the Footer
        targetState = 'footer';
        targetPose = 'wave';
        targetSpeech = isInFooter ? "Got a project? <b>Let’s talk!</b>" : PROJECT_NEXT_ANNOUNCEMENTS.p3;
        targetHideBubble = false;
        projectSentenceStateRef.current.activeProject = null;
      } else {
        // Pure Project 3 (Museling): Mascot stays at Right Bottom, pointing left at Museling
        const isP3Active = isP3CardCentered || projectSentenceStateRef.current.activeProject === 'p3';

        if (isP3Active) {
          // Mascot starts explaining the project AFTER the image comes into the middle of the screen
          if (projectSentenceStateRef.current.activeProject !== 'p3') {
            projectSentenceStateRef.current.activeProject = 'p3';
            projectSentenceIndicesRef.current.p3 = 0;
            displayProjectSentence('p3', 0);
          }
          targetState = 'p3';
          targetPose = 'pointLeft';
          const sIdx = projectSentenceIndicesRef.current.p3;
          targetSpeech = PROJECT_SENTENCES.p3[sIdx];
          targetHideBubble = false;
        } else {
          // Museling image has NOT yet reached the middle of the screen
          if (projectSentenceStateRef.current.activeProject === 'p3') {
            if (autoAdvanceTimerRef.current) {
              clearTimeout(autoAdvanceTimerRef.current);
              autoAdvanceTimerRef.current = null;
            }
          }
          projectSentenceStateRef.current.activeProject = null;
          targetState = 'p3Approaching';
          targetPose = 'pointLeft';
          targetSpeech = PROJECT_NEXT_ANNOUNCEMENTS.p2;
          targetHideBubble = false;
        }
      }
    }

    setMascotX(targetX);
    setMascotAlign(targetAlign);

    // In the new full contact/footer section, the mascot rests grounded at the bottom right
    setMascotY(0);

    // Apply pose and speech updates immediately on state, sentence, or bubble visibility change
    if (
      scrollStateRef.current !== targetState ||
      currentSpeechRef.current !== targetSpeech ||
      currentHideBubbleRef.current !== targetHideBubble
    ) {
      scrollStateRef.current = targetState;
      currentSpeechRef.current = targetSpeech;
      currentHideBubbleRef.current = targetHideBubble;
      if (mascotRef.current) {
        if (targetPose) {
          mascotRef.current.setPose(targetPose, {
            speech: targetSpeech,
            hideBubble: targetHideBubble,
            isSpeaking: !targetHideBubble && !!targetSpeech,
            targetY: targetState === 'aboutPointing' ? LINE_TARGET_Y[activeSentenceIdxRef.current] || 0.05 : 0.05,
          });
        } else {
          mascotRef.current.setPose(null, {
            hideBubble: targetHideBubble,
          });
        }
      }
    }
  }, [displayProjectSentence]);

  // Scroll gesture listener: On each scroll tick/flick, advance or step back the project statement.
  // Once the mascot starts explaining, the section becomes STATIC (no page movement on scrolling).
  // Only the texts in the bubble change. After all bubbles finish, scrolling moves down to next section!
  useEffect(() => {
    let accumulatedDelta = 0;
    let lastStepTime = 0;
    let resetTimer = null;

    const handleWheel = (e) => {
      if (e.deltaY < 0) {
        // Scrolling upwards: mascot stays quiet and slabs move down freely without blocking scroll
        if (scrollDirectionRef.current !== 'up') {
          silenceForUpwardScroll();
          updateLayout();
        } else {
          silenceForUpwardScroll();
        }
        return;
      }

      if (e.deltaY > 0 && scrollDirectionRef.current !== 'down') {
        scrollDirectionRef.current = 'down';
        updateLayout();
      }

      const activeProj = projectSentenceStateRef.current.activeProject;
      if (!activeProj) return;

      const sentences = PROJECT_SENTENCES[activeProj];
      if (!sentences) return;

      const currentIdx = projectSentenceIndicesRef.current[activeProj] ?? 0;
      const isCompleted = projectCompletedRef.current[activeProj];

      if (e.deltaY > 0) {
        // Scrolling down:
        // Untill all the information about a project is given no matter how much the users scrolls it down it wont go to the next project!
        if (!isCompleted) {
          accumulatedDelta += e.deltaY;
          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            accumulatedDelta = 0;
          }, 180);

          const now = Date.now();
          const threshold = 20; // responsive threshold for a scroll notch / trackpad stroke
          const cooldown = 320; // comfortable pacing between statements

          if (accumulatedDelta >= threshold && now - lastStepTime >= cooldown) {
            lastStepTime = now;
            accumulatedDelta = 0;

            if (currentIdx < sentences.length - 1) {
              advanceProjectSentence(1);
            } else {
              // We are currently on the final bubble (idx 3).
              // All 4 bubbles have been shown!
              // Release static lock so user can scroll next slab over current slab!
              announceProjectComplete(activeProj);
            }
          }

          if (!projectCompletedRef.current[activeProj]) {
            e.preventDefault();
            return;
          }
        }
        // If isCompleted is true, allow natural page scroll to next section!
      }
    };

    let touchStartY = 0;
    let lastTouchTime = 0;
    const handleTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchMove = (e) => {
      const currentY = e.touches[0].clientY;
      const diff = touchStartY - currentY; // diff > 0 is scroll down

      if (diff < -4) {
        if (scrollDirectionRef.current !== 'up') {
          silenceForUpwardScroll();
          updateLayout();
        } else {
          silenceForUpwardScroll();
        }
        touchStartY = currentY;
        return;
      }

      if (diff > 4 && scrollDirectionRef.current !== 'down') {
        scrollDirectionRef.current = 'down';
        updateLayout();
      }

      const activeProj = projectSentenceStateRef.current.activeProject;
      if (!activeProj) return;

      const sentences = PROJECT_SENTENCES[activeProj];
      if (!sentences) return;

      const currentIdx = projectSentenceIndicesRef.current[activeProj] ?? 0;
      const isCompleted = projectCompletedRef.current[activeProj];

      if (diff > 0) {
        if (!isCompleted) {
          const now = Date.now();
          if (diff > 25 && now - lastTouchTime >= 320) {
            lastTouchTime = now;
            touchStartY = currentY;
            if (currentIdx < sentences.length - 1) {
              advanceProjectSentence(1);
            } else {
              announceProjectComplete(activeProj);
            }
          }
          if (!projectCompletedRef.current[activeProj]) {
            if (e.cancelable) e.preventDefault();
            return;
          }
        }
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (scrollDirectionRef.current !== 'up') {
          silenceForUpwardScroll();
          updateLayout();
        } else {
          silenceForUpwardScroll();
        }
        return;
      }

      if ((e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') && scrollDirectionRef.current !== 'down') {
        scrollDirectionRef.current = 'down';
        updateLayout();
      }

      const activeProj = projectSentenceStateRef.current.activeProject;
      if (!activeProj) return;

      const sentences = PROJECT_SENTENCES[activeProj];
      if (!sentences) return;

      const currentIdx = projectSentenceIndicesRef.current[activeProj] ?? 0;
      const isCompleted = projectCompletedRef.current[activeProj];

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        if (!isCompleted) {
          if (currentIdx < sentences.length - 1) {
            e.preventDefault();
            advanceProjectSentence(1);
          } else {
            announceProjectComplete(activeProj);
          }
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      if (resetTimer) clearTimeout(resetTimer);
      if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current);
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    };
  }, [advanceProjectSentence, announceProjectComplete, silenceForUpwardScroll, updateLayout]);

  useEffect(() => {
    let animFrame = null;
    const onScroll = () => {
      isScrollingRef.current = true;
      if (scrollStopTimerRef.current) {
        clearTimeout(scrollStopTimerRef.current);
      }
      scrollStopTimerRef.current = setTimeout(() => {
        isScrollingRef.current = false;
        updateLayout();
      }, 650);

      if (animFrame) return;
      animFrame = requestAnimationFrame(() => {
        animFrame = null;
        updateLayout();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateLayout();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (scrollStopTimerRef.current) clearTimeout(scrollStopTimerRef.current);
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [updateLayout, advanceProjectSentence]);

  // Callback from AboutSection during scroll-scrub
  const handleAboutProgress = useCallback((progress, activeSentenceIdx, isFirstParagraphFull, rect, isSecondParagraphStarted) => {
    isScrollingRef.current = true;
    if (scrollStopTimerRef.current) {
      clearTimeout(scrollStopTimerRef.current);
    }
    scrollStopTimerRef.current = setTimeout(() => {
      isScrollingRef.current = false;
      updateLayout();
    }, 650);

    activeSentenceIdxRef.current = activeSentenceIdx;
    aboutProgressRef.current = progress;
    isFirstParagraphFullRef.current = isFirstParagraphFull;
    isSecondParagraphStartedRef.current = !!isSecondParagraphStarted;
    if (mascotRef.current && scrollStateRef.current === 'aboutPointing') {
      const targetY = LINE_TARGET_Y[activeSentenceIdx] ?? 0.05;
      mascotRef.current.updateTargetY(targetY);
    }
    updateLayout();
  }, [updateLayout]);

  return (
    <div className="w-full min-h-screen bg-[#0a3149] text-paper relative selection:bg-paper selection:text-ink">
      
      {/* 1. Hero Section (100vh Fullscreen Deep Blue) */}
      <section ref={heroRef} className="relative w-full h-screen bg-[#0a3149] overflow-hidden">
        {/* 1700px Centered Desktop Container */}
        <div className="relative w-full max-w-[1700px] h-full mx-auto overflow-hidden">
          <Navbar onContactClick={handleContactClick} />
          <HeroBanner mascotRef={mascotRef} />
        </div>
      </section>

      {/* 2. About Section (White/Paper Background with Scroll-Driven Word Reveal) */}
      <AboutSection ref={aboutRef} onProgressUpdate={handleAboutProgress} />

      {/* 3. Projects Section (3 Distinct Color-Themed Project Showcases) */}
      <ProjectsSection
        project1Ref={project1Ref}
        project2Ref={project2Ref}
        project3Ref={project3Ref}
        p1CardRef={p1CardRef}
        p2CardRef={p2CardRef}
        p3CardRef={p3CardRef}
        onFeatureClick={handleFeatureClick}
      />

      {/* 4. Footer & Contact Me Section */}
      <Footer ref={footerRef} mascotRef={mascotRef} />

      {/* 5. Persistent 3D Bayer-Dithered Mascot (Above all, touching bottom of screen) */}
      <div
        className="fixed bottom-0 z-[9999] flex flex-col items-center pointer-events-none overflow-visible"
        style={{
          width: `${mascotWidth}px`,
          transform: `translate(${Math.round(mascotX)}px, ${Math.round(mascotY)}px)`,
          left: 0,
        }}
      >
        <div className="w-full pointer-events-auto">
          <AditiMascot ref={mascotRef} align={mascotAlign} />
        </div>
      </div>

    </div>
  );
}

export default App;
