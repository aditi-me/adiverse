import React, { useState, useEffect, useRef, forwardRef } from 'react';

// Custom Crisp Vector Icons with Bold Borders for Dress Me Up
function HatIcon({ className = "w-10 h-8" }) {
  return (
    <svg className={className} viewBox="0 0 42 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Brim with crisp white border */}
      <ellipse cx="21" cy="27" rx="19" ry="5.5" fill="#18181c" stroke="#ffffff" strokeWidth="2.2" />
      {/* Crown cylinder with white top rim */}
      <path
        d="M10 26 L12 9 C12 6.5 15.5 5 21 5 C26.5 5 30 6.5 30 9 L32 26 Z"
        fill="#202026"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Ribbon band in pure white */}
      <path
        d="M11 23.5 C15 25.5 27 25.5 31 23.5 L31.5 26.5 C27 28.5 15 28.5 10.5 26.5 Z"
        fill="#ffffff"
      />
      {/* Top crown highlight */}
      <ellipse cx="21" cy="8.5" rx="9" ry="2.8" fill="#303038" stroke="#ffffff" strokeWidth="1.8" />
    </svg>
  );
}

function SunglassesIcon({ className = "w-11 h-7" }) {
  return (
    <svg className={className} viewBox="0 0 46 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Browline top bar with crisp white border */}
      <path d="M3 8 L43 8 L40 11 L6 11 Z" fill="#ffffff" />
      {/* Left frame & lens */}
      <rect x="4" y="9" width="16" height="13" rx="3.5" fill="#121216" stroke="#ffffff" strokeWidth="2.2" />
      <line x1="8" y1="12" x2="11" y2="19" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      {/* Bridge */}
      <rect x="20" y="10" width="6" height="3" fill="#ffffff" />
      {/* Right frame & lens */}
      <rect x="26" y="9" width="16" height="13" rx="3.5" fill="#121216" stroke="#ffffff" strokeWidth="2.2" />
      <line x1="30" y1="12" x2="33" y2="19" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      {/* Temple bars */}
      <line x1="4" y1="9" x2="1" y2="7" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <line x1="42" y1="9" x2="45" y2="7" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function VanityBagIcon({ className = "w-10 h-9" }) {
  return (
    <svg className={className} viewBox="0 0 42 38" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Shoulder strap looping above vanity bag */}
      <path d="M12 18 C12 6 30 6 30 18" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
      {/* Strap gold ring mounts */}
      <circle cx="12" cy="18" r="2" fill="#f5d061" stroke="#ffffff" strokeWidth="1" />
      <circle cx="30" cy="18" r="2" fill="#f5d061" stroke="#ffffff" strokeWidth="1" />
      {/* Main structured case body with crisp white perimeter border */}
      <rect x="6" y="17" width="30" height="19" rx="3" fill="#16161c" stroke="#ffffff" strokeWidth="2.4" />
      {/* Front flap with white border */}
      <path d="M8 18 H34 V25 C34 26 32 27 28 27 H14 C10 27 8 26 8 25 Z" fill="#25252e" stroke="#ffffff" strokeWidth="1.8" />
      {/* Gold metallic turn-lock clasp */}
      <rect x="18.5" y="24" width="5" height="5" rx="1" fill="#f5d061" stroke="#ffffff" strokeWidth="1" />
      <circle cx="21" cy="26.5" r="0.8" fill="#16161c" />
    </svg>
  );
}

const WARDROBE_ITEMS = [
  {
    id: 'hat',
    name: 'Fancy Top Hat',
    targetZone: 'Head',
    Icon: HatIcon,
  },
  {
    id: 'sunglasses',
    name: 'Retro Sunglasses',
    targetZone: 'Eyes',
    Icon: SunglassesIcon,
  },
  {
    id: 'bag',
    name: 'Vanity Handbag',
    targetZone: 'Shoulder',
    Icon: VanityBagIcon,
  },
];

export const Footer = forwardRef(function Footer({ mascotRef }, ref) {
  const [accessories, setAccessories] = useState({
    sunglasses: false,
    hat: false,
    bag: false,
  });

  const [flyingIds, setFlyingIds] = useState([]);
  const [caughtItem, setCaughtItem] = useState(null);
  const [caughtPos, setCaughtPos] = useState({ x: 0, y: 0 });

  const flyPhysicsRef = useRef({});
  const flyElRefs = useRef({});
  const flyingIdsRef = useRef([]);
  flyingIdsRef.current = flyingIds;
  const caughtIdRef = useRef(null);
  const dressBtnRef = useRef(null);

  // Sync accessories from mascot if available
  useEffect(() => {
    if (mascotRef?.current?.getAccessories) {
      setAccessories(mascotRef.current.getAccessories());
    }
  }, [mascotRef]);

  const flyingActive = flyingIds.length > 0;

  // Toggle mascot cursor-watching whenever flying catch mode is active
  useEffect(() => {
    if (mascotRef?.current?.setCatchMode) {
      mascotRef.current.setCatchMode(flyingActive);
    }
  }, [flyingActive, mascotRef]);

  // Run 60fps bouncing/floating flight loop for uncaught items
  useEffect(() => {
    if (flyingIds.length === 0) return;

    let animId = null;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const minX = 68;
      const maxX = Math.max(minX + 40, w - 68);
      const minY = 82;
      const maxY = Math.max(minY + 40, h - 92);

      flyingIds.forEach((id) => {
        if (caughtIdRef.current === id) return;
        const p = flyPhysicsRef.current[id];
        const el = flyElRefs.current[id];
        if (!p || !el) return;

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.x <= minX) {
          p.x = minX;
          p.vx = Math.abs(p.vx);
        } else if (p.x >= maxX) {
          p.x = maxX;
          p.vx = -Math.abs(p.vx);
        }

        if (p.y <= minY) {
          p.y = minY;
          p.vy = Math.abs(p.vy);
        } else if (p.y >= maxY) {
          p.y = maxY;
          p.vy = -Math.abs(p.vy);
        }

        const t = now * 0.004 + p.phase;
        const bobY = Math.sin(t) * 10;
        const tilt = Math.sin(t * 0.85) * 12;

        el.style.transform = `translate3d(${p.x}px, ${p.y + bobY}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg)`;
      });

      animId = requestAnimationFrame(step);
    };

    step(performance.now());
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [flyingIds]);

  const stopCatchGame = () => {
    setFlyingIds([]);
    setCaughtItem(null);
    caughtIdRef.current = null;
    if (mascotRef?.current?.setDragAnticipation) {
      mascotRef.current.setDragAnticipation(null);
    }
    if (mascotRef?.current?.setCatchMode) {
      mascotRef.current.setCatchMode(false);
    }
  };

  // Start / toggle Flying Accessories Catch Mode on tapping "Dress me up"
  const handleDressMeUpTap = () => {
    if (flyingActive) {
      stopCatchGame();
      return;
    }

    let targetItems = WARDROBE_ITEMS.filter((item) => !accessories[item.id]);
    // If all 3 are already equipped, reset them and launch all 3 again so the user can catch & dress up again!
    if (targetItems.length === 0) {
      const allOff = { sunglasses: false, hat: false, bag: false };
      if (mascotRef?.current?.setAccessories) {
        mascotRef.current.setAccessories(allOff);
      }
      setAccessories(allOff);
      targetItems = [...WARDROBE_ITEMS];
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const btnRect = dressBtnRef.current?.getBoundingClientRect();
    const originX = btnRect ? btnRect.left + btnRect.width / 2 : w * 0.38;
    const originY = btnRect ? Math.min(h * 0.72, btnRect.top - 40) : h * 0.65;

    const velocities = [
      { vx: 135, vy: -145, phase: 0.0 },
      { vx: -145, vy: -130, phase: 2.1 },
      { vx: 115, vy: 135, phase: 4.2 },
    ];

    targetItems.forEach((item, idx) => {
      const spreadX = (idx - 1) * Math.min(130, w * 0.14);
      const v = velocities[idx % velocities.length];
      flyPhysicsRef.current[item.id] = {
        x: Math.max(84, Math.min(w - 84, originX + spreadX)),
        y: Math.max(96, Math.min(h - 110, originY - 40 - idx * 35)),
        vx: v.vx * (Math.random() > 0.5 ? 1 : -1),
        vy: v.vy,
        phase: v.phase,
      };
    });

    setFlyingIds(targetItems.map((item) => item.id));
    if (mascotRef?.current?.setGreeting) {
      mascotRef.current.setGreeting("Catch the flying <b>hat, shades & bag</b> and drop them on me!");
    }
  };

  const handleEquipAccessory = (name, remainingIds) => {
    if (mascotRef?.current?.setAccessory) {
      mascotRef.current.setAccessory(name, true);
    } else if (mascotRef?.current?.toggleAccessory) {
      mascotRef.current.toggleAccessory(name);
    }
    setAccessories((prev) => ({
      ...prev,
      [name]: true,
    }));

    if (remainingIds.length === 0) {
      if (mascotRef?.current?.setCatchMode) {
        mascotRef.current.setCatchMode(false);
      }
      if (mascotRef?.current?.setGreeting) {
        mascotRef.current.setGreeting("You caught them all! <b>Full outfit equipped!</b>");
      }
    }
  };

  // Show a trick: randomly plays any right-click activity
  const handleShowTrick = () => {
    if (mascotRef?.current?.playRandomTrick) {
      mascotRef.current.playRandomTrick();
    }
  };

  // Catch a flying accessory on pointerdown and drag it onto the mascot
  const handleCatchFlyingItem = (e, item) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();

    caughtIdRef.current = item.id;
    setCaughtItem(item);
    setCaughtPos({ x: e.clientX, y: e.clientY });

    if (mascotRef?.current?.setDragAnticipation) {
      mascotRef.current.setDragAnticipation(item.id);
    }

    const onPointerMove = (moveEvt) => {
      setCaughtPos({ x: moveEvt.clientX, y: moveEvt.clientY });
    };

    const onPointerUp = (upEvt) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      const mascotElem = document.querySelector('.mascot-pixel-canvas');
      let droppedOnMascot = false;
      if (mascotElem) {
        const rect = mascotElem.getBoundingClientRect();
        if (
          upEvt.clientX >= rect.left - 85 &&
          upEvt.clientX <= rect.right + 85 &&
          upEvt.clientY >= rect.top - 85 &&
          upEvt.clientY <= rect.bottom + 85
        ) {
          droppedOnMascot = true;
        }
      }

      if (droppedOnMascot) {
        const next = flyingIdsRef.current.filter((id) => id !== item.id);
        setFlyingIds(next);
        handleEquipAccessory(item.id, next);
      } else if (flyPhysicsRef.current[item.id]) {
        // Released away from mascot: let it fly again from release coordinates
        const w = window.innerWidth;
        const h = window.innerHeight;
        flyPhysicsRef.current[item.id].x = Math.max(68, Math.min(w - 68, upEvt.clientX));
        flyPhysicsRef.current[item.id].y = Math.max(82, Math.min(h - 92, upEvt.clientY));
        flyPhysicsRef.current[item.id].vx = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 45);
        flyPhysicsRef.current[item.id].vy = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 45);
      }

      caughtIdRef.current = null;
      setCaughtItem(null);
      if (mascotRef?.current?.setDragAnticipation) {
        mascotRef.current.setDragAnticipation(null);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <footer
      ref={ref}
      id="contact"
      className="relative z-40 w-full bg-[#0a0a0c] text-white min-h-[90vh] lg:min-h-screen py-14 sm:py-20 lg:py-[clamp(2.5rem,7vh,6.5rem)] px-6 sm:px-12 lg:px-20 flex flex-col justify-between overflow-hidden selection:bg-white selection:text-black border-t border-white/10"
    >
      {/* Flying Accessories Layer — Pure items flowing freely with no circles or text */}
      {flyingActive && (
        <div className="fixed inset-0 pointer-events-none z-[10000] overflow-hidden">
          {WARDROBE_ITEMS.filter((item) => flyingIds.includes(item.id) && caughtItem?.id !== item.id).map((item) => {
            const IconComponent = item.Icon;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  flyElRefs.current[item.id] = el;
                }}
                onPointerDown={(e) => handleCatchFlyingItem(e, item)}
                style={{
                  left: 0,
                  top: 0,
                  touchAction: 'none',
                }}
                className="fixed pointer-events-auto cursor-grab active:cursor-grabbing select-none p-2 group will-change-transform"
              >
                <IconComponent className="w-20 h-16 sm:w-24 sm:h-20 drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)] transition-transform group-hover:scale-110" />
              </div>
            );
          })}
        </div>
      )}

      {/* Caught Accessory Locked Under Pointer while bringing to Mascot */}
      {caughtItem && (
        <div
          className="fixed pointer-events-none z-[10001] -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${caughtPos.x}px`, top: `${caughtPos.y}px` }}
        >
          <caughtItem.Icon className="w-20 h-16 sm:w-24 sm:h-20 scale-110 drop-shadow-[0_8px_18px_rgba(0,0,0,0.9)]" />
        </div>
      )}

      {/* Subtle architectural vertical columns grid matching reference */}
      <div className="absolute inset-0 grid grid-cols-6 sm:grid-cols-12 pointer-events-none opacity-40">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="border-r border-white/[0.04] h-full" />
        ))}
      </div>

      {/* Top & Middle Section: Headline & Contact Email */}
      <div className="relative z-10 max-w-5xl">
        <div className="space-y-3 sm:space-y-5 lg:space-y-[clamp(0.75rem,2vh,1.5rem)]">
          <h2 className="text-5xl sm:text-7xl md:text-7xl lg:text-[clamp(3.75rem,min(7.5vw,11vh),8rem)] font-black tracking-tight text-white leading-[0.98]">
            Got a project?
          </h2>
          <p className="text-xl sm:text-2xl lg:text-[clamp(1.25rem,min(2vw,3vh),1.875rem)] font-medium text-white/60 tracking-tight">
            I'm taking on new work.
          </p>
        </div>

        <div className="mt-8 sm:mt-10 lg:mt-[clamp(1.5rem,4vh,3.5rem)]">
          <a
            href="mailto:aditibiswas513@gmail.com"
            className="inline-block text-2xl sm:text-3xl md:text-4xl lg:text-[clamp(1.75rem,min(3vw,4.5vh),3rem)] font-normal text-white underline underline-offset-[10px] sm:underline-offset-[14px] decoration-white/40 hover:decoration-white hover:opacity-90 transition-all"
          >
            aditibiswas513@gmail.com
          </a>
        </div>
      </div>

      {/* Bottom Section: 3 Columns Grid for Links, Dress me up (Flying Catch Game) & Show a trick */}
      <div className="relative z-10 pt-12 sm:pt-16 lg:pt-[clamp(2rem,5vh,5rem)] pb-[24vh] sm:pb-[26vh] lg:pb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 max-w-5xl items-start">
          
          {/* Column 1: LinkedIn & Copyright (3 cols) */}
          <div className="md:col-span-3 flex flex-col space-y-4">
            <a
              href="https://www.linkedin.com/in/aditi-biswas-bb909a1bb"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-2xl sm:text-3xl font-bold text-white hover:text-white/80 transition-colors"
            >
              <span>LinkedIn</span>
              <span className="text-xl sm:text-2xl transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </a>
            <p className="text-xs sm:text-sm font-mono text-white/40">
              © 2026 Aditi B.
            </p>
          </div>

          {/* Column 2: GitHub & Dress me up (launches flying items to catch) (6 cols) */}
          <div className="md:col-span-6 flex flex-col space-y-4 relative">
            <div className="flex flex-col space-y-3">
              <a
                href="https://github.com/aditi-me"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-2xl sm:text-3xl font-bold text-white hover:text-white/80 transition-colors"
              >
                <span>GitHub</span>
                <span className="text-xl sm:text-2xl transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  ref={dressBtnRef}
                  type="button"
                  onClick={handleDressMeUpTap}
                  className={`text-xs sm:text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 group w-fit ${
                    flyingActive ? 'text-white font-bold' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span>Dress me up</span>
                </button>
              </div>
            </div>
          </div>

          {/* Column 3: Show a Trick (3 cols) */}
          <div className="md:col-span-3 flex flex-col justify-start space-y-3">
            <button
              onClick={handleShowTrick}
              className="text-xs sm:text-sm font-medium text-white/60 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-2 group w-fit pb-1 border-b border-white/20 hover:border-white"
            >
              <span className="font-bold text-white text-sm sm:text-base">Show a trick</span>
              <span className="text-xs transition-transform group-hover:translate-x-1">
                →
              </span>
            </button>
            <p className="text-[11px] font-mono text-white/40 leading-relaxed max-w-[200px]">
              Plays random right-click activity (dance, wave, sneeze, photo, panic).
            </p>
          </div>

        </div>
      </div>
    </footer>
  );
});

export default Footer;
