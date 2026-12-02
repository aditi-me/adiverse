import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef, useCallback } from 'react';
import * as THREE from 'three';

const TRICKS = [
  { id: 'wave', label: 'Wave' },
  { id: 'tuck', label: 'Tuck hair' },
  { id: 'dance', label: 'Dance' },
  { id: 'sneeze', label: 'Sneeze' },
  { id: 'panic', label: 'Panic' },
  { id: 'sulk', label: 'Sulk' },
  { id: 'photo', label: 'Click photo' },
  { id: 'dead', label: 'Play dead' },
];

const QUIPS = {
  dance: 'Nobody’s <b>watching</b>, right?',
  sneeze: '<b>Achoo!</b> Sorry.',
  panic: '<b>Aaah!</b> Who broke prod?',
  sulk: '<b>Hmph.</b> Not talking to you.',
  angry: 'I am <b>so</b> done.',
  photo: 'Say <b>cheese</b>!',
  dead: 'I’m <b>dead</b>. Totally dead.',
  hat: 'Ta-da! <b>Fancy</b>, right?',
  wave: 'Hi, I’m <b>Aditi</b>!',
  tuck: 'Just fixing my <b>hair</b>… hehe.',
  point: 'I am working as a <b>frontend developer</b> for <b>2 years</b>.',
  explain: 'I am slowly learning <b>React</b> with <b>TypeScript</b> and <b>Three.js</b>.',
  travelLeft: 'Moving along...',
};

const DURS = {
  dance: 3.5,
  sneeze: 1.6,
  wave: 3.6,
  tuck: 3.4,
  panic: 3,
  sulk: 5.2,
  angry: 3.2,
  photo: 3.6,
  dead: 4,
  hat: 4,
  point: 9999,
  explain: 9999,
  travelLeft: 9999,
};

const DEFAULT_GREETING = "Hi, I’m <b>Aditi</b>. Scroll down and I’ll show you around about me.";

// 8x8 Bayer dithering matrix
function generateBayer(n) {
  let m = [[0]];
  while (m.length < n) {
    const s = m.length;
    const b = [];
    for (let y = 0; y < 2 * s; y++) b[y] = [];
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const v = m[y][x] * 4;
        b[y][x] = v;
        b[y][x + s] = v + 2;
        b[y + s][x] = v + 3;
        b[y + s][x + s] = v + 1;
      }
    }
    m = b;
  }
  return m;
}

const B = generateBayer(8);

export const AditiMascot = forwardRef(function AditiMascot(
  {
    initialGreeting = DEFAULT_GREETING,
    className = "",
    align = "right",
  },
  ref
) {
  const canvasRef = useRef(null);
  const flashRef = useRef(null);
  const containerRef = useRef(null);
  const menuRef = useRef(null);

  const [speech, setSpeech] = useState(initialGreeting);
  const [activeTrick, setActiveTrick] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [popState, setPopState] = useState('open'); // 'open' | 'popping-off'
  const popStateRef = useRef('open');
  popStateRef.current = popState;
  const popTimeoutRef = useRef(null);
  const currentSpeechRef = useRef(initialGreeting);
  const bubbleVisibleRef = useRef(false);
  bubbleVisibleRef.current = bubbleVisible;

  const [sleepActive, setSleepActive] = useState(false);
  const sleepActiveRef = useRef(false);
  const [wakeUpActive, setWakeUpActive] = useState(false);
  const wakeUpActiveRef = useRef(false);
  const wakeUpTimeoutRef = useRef(null);

  const animRef = useRef(null);
  const timerRef = useRef(null);
  const playTrickRef = useRef(null);
  const setPoseRef = useRef(null);
  const updateTargetYRef = useRef(null);

  // Dress Me Up Accessories State: Sunglasses, Hat, Bag
  const [dressedAccessories, setDressedAccessories] = useState({
    sunglasses: false,
    hat: false,
    bag: false,
  });
  const dressedAccessoriesRef = useRef({
    sunglasses: false,
    hat: false,
    bag: false,
  });
  dressedAccessoriesRef.current = dressedAccessories;

  // Drag Anticipation & Catch Mode: when catching flying accessories or dragging onto mascot
  const [dragAnticipation, setDragAnticipation] = useState(null); // 'hat' | 'sunglasses' | 'bag' | null
  const dragAnticipationRef = useRef(null);
  dragAnticipationRef.current = dragAnticipation;
  const setDragAnticipationRef = useRef(null);
  const catchModeRef = useRef(false);

  const toggleAccessoryRef = useRef(null);
  const setAccessoriesRef = useRef(null);
  const playRandomTrickRef = useRef(null);

  // Transition speech with pop-off -> pop-open animation cycle
  const transitionSpeech = useCallback((newSpeech, shouldHideBubble = false) => {
    if (popTimeoutRef.current) {
      clearTimeout(popTimeoutRef.current);
      popTimeoutRef.current = null;
    }

    if (shouldHideBubble || !newSpeech) {
      if (bubbleVisibleRef.current) {
        setPopState('popping-off');
        popStateRef.current = 'popping-off';
        popTimeoutRef.current = setTimeout(() => {
          setBubbleVisible(false);
          bubbleVisibleRef.current = false;
          currentSpeechRef.current = '';
          popTimeoutRef.current = null;
        }, 160);
      } else {
        setBubbleVisible(false);
        bubbleVisibleRef.current = false;
        currentSpeechRef.current = '';
      }
      return;
    }

    // If speech is identical and bubble is already visible and open, do not re-pop!
    if (newSpeech === currentSpeechRef.current && bubbleVisibleRef.current && popStateRef.current === 'open') {
      return;
    }

    // If bubble is already open with content, POP OFF first then POP OPEN with next text!
    if (bubbleVisibleRef.current && currentSpeechRef.current) {
      setPopState('popping-off');
      popStateRef.current = 'popping-off';
      popTimeoutRef.current = setTimeout(() => {
        currentSpeechRef.current = newSpeech;
        setSpeech(newSpeech);
        setPopState('open');
        popStateRef.current = 'open';
        setBubbleVisible(true);
        bubbleVisibleRef.current = true;
        popTimeoutRef.current = null;
      }, 170);
    } else {
      // Bubble was closed: directly POP OPEN!
      currentSpeechRef.current = newSpeech;
      setSpeech(newSpeech);
      setPopState('open');
      popStateRef.current = 'open';
      setBubbleVisible(true);
      bubbleVisibleRef.current = true;
    }
  }, []);

  // Dress Up Accessory Toggle Handler with reactive dialogue
  const toggleAccessory = useCallback((name) => {
    setDressedAccessories((prev) => {
      const nextVal = !prev[name];
      const next = { ...prev, [name]: nextVal };
      dressedAccessoriesRef.current = next;

      if (nextVal) {
        if (name === 'sunglasses') {
          transitionSpeech("Swapped to my <b>cool shades</b>!", false);
        } else if (name === 'hat') {
          transitionSpeech("Ta-da! Fits my <b>head</b> perfectly!", false);
        } else if (name === 'bag') {
          transitionSpeech("Wore my <b>vanity bag</b> on my shoulder!", false);
        }
      } else {
        const anyLeft = Object.values(next).some(Boolean);
        if (!anyLeft) {
          transitionSpeech("Back to my <b>classic</b> style!", false);
        } else {
          transitionSpeech("Swapped my <b>accessories</b>!", false);
        }
      }
      return next;
    });
  }, [transitionSpeech]);
  toggleAccessoryRef.current = toggleAccessory;

  const setAccessoriesHandler = useCallback((newAccs) => {
    setDressedAccessories(newAccs);
    dressedAccessoriesRef.current = newAccs;
  }, []);
  setAccessoriesRef.current = setAccessoriesHandler;

  const setDragAnticipationHandler = useCallback((itemType) => {
    setDragAnticipation(itemType);
    dragAnticipationRef.current = itemType;
  }, []);
  setDragAnticipationRef.current = setDragAnticipationHandler;

  // Show a trick: randomly pick an activity that normally people see on right click!
  const playRandomTrick = useCallback(() => {
    const trickList = ['wave', 'tuck', 'dance', 'sneeze', 'panic', 'sulk', 'photo', 'dead'];
    const candidates = trickList.filter((id) => id !== activeTrick);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || 'wave';
    if (playTrickRef.current) {
      playTrickRef.current(chosen);
    }
    return chosen;
  }, [activeTrick]);
  playRandomTrickRef.current = playRandomTrick;

  useImperativeHandle(ref, () => ({
    playTrick: (trickName) => {
      if (playTrickRef.current) {
        playTrickRef.current(trickName);
      }
    },
    playRandomTrick: () => {
      if (playRandomTrickRef.current) {
        return playRandomTrickRef.current();
      }
    },
    toggleAccessory: (name) => {
      if (toggleAccessoryRef.current) {
        return toggleAccessoryRef.current(name);
      }
    },
    setAccessory: (name, value) => {
      setDressedAccessories((prev) => {
        const next = { ...prev, [name]: !!value };
        dressedAccessoriesRef.current = next;
        if (value) {
          if (name === 'sunglasses') {
            transitionSpeech("Swapped to my <b>cool shades</b>!", false);
          } else if (name === 'hat') {
            transitionSpeech("Ta-da! Fits my <b>head</b> perfectly!", false);
          } else if (name === 'bag') {
            transitionSpeech("Wore my <b>vanity bag</b> on my shoulder!", false);
          }
        }
        return next;
      });
    },
    setAccessories: (newAccs) => {
      if (setAccessoriesRef.current) {
        setAccessoriesRef.current(newAccs);
      }
    },
    setDragAnticipation: (itemType) => {
      if (setDragAnticipationRef.current) {
        setDragAnticipationRef.current(itemType);
      }
    },
    setCatchMode: (enabled) => {
      catchModeRef.current = !!enabled;
    },
    getAccessories: () => dressedAccessoriesRef.current,
    setPose: (poseName, options) => {
      if (setPoseRef.current) {
        setPoseRef.current(poseName, options);
      }
    },
    updateTargetY: (y) => {
      if (updateTargetYRef.current) {
        updateTargetYRef.current(y);
      }
    },
    setGreeting: (text) => {
      transitionSpeech(text, false);
    },
  }));

  // Right-click anywhere on the mascot or speech bubble to toggle the tricks bubble
  const handleContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setBubbleVisible(true);
    bubbleVisibleRef.current = true;
    setMenuOpen((prev) => !prev);
  };

  // Close tricks menu on click outside, Escape, or scroll
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        canvasRef.current &&
        !canvasRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handleScroll = () => {
      setMenuOpen(false);
    };

    window.addEventListener('pointerdown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    // 336x270 provides 2.25x higher grain density than the base 224x180,
    // producing fine, rich Bayer dither grain while preserving the 1-bit pixel art identity
    const W = 336;
    const H = 270;

    const outCanvas = canvasRef.current;
    if (!outCanvas) return;
    outCanvas.width = W;
    outCanvas.height = H;

    const ctx = outCanvas.getContext('2d', { willReadFrequently: true });
    const tmp = document.createElement('canvas');
    tmp.width = W;
    tmp.height = H;
    const tg = tmp.getContext('2d', { willReadFrequently: true });

    // 1) 3D Scene Setup
    const r = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    r.setSize(W, H);
    r.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 50);
    cam.position.set(0, -0.22, 8.4);
    cam.lookAt(0, -0.22, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.58));
    const sun = new THREE.DirectionalLight(0xffffff, 0.88);
    sun.position.set(-3, 4, 5);
    scene.add(sun);

    const M = (c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
    const SKIN = M(0xfbf3ec);
    const HAIR = M(0x6b3f2a);
    const SWEATER = M(0xa4ad9b);
    const INK = M(0x0b0b0c);
    const WHITE = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const BOW = M(0xffffff);

    const sph = (rad, mat, ws = 20, hs = 14) =>
      new THREE.Mesh(new THREE.SphereGeometry(rad, ws, hs), mat);

    const root = new THREE.Group();
    scene.add(root);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 2.6, 28), SWEATER);
    torso.scale.z = 0.5;
    torso.position.y = -2.9;
    root.add(torso);

    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.6, 16), SWEATER);
    yoke.rotation.z = Math.PI / 2;
    yoke.scale.z = 0.9;
    yoke.position.y = -1.6;
    root.add(yoke);

    [-1, 1].forEach((s) => {
      const b = sph(0.45, SWEATER, 14, 10);
      b.position.set(s * 1.3, -1.6, 0);
      root.add(b);
    });

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.38, 0.8, 12), SKIN);
    neck.position.y = -1.2;
    root.add(neck);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 20), SWEATER);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, -1.52, 0);
    root.add(collar);

    const head = new THREE.Group();
    head.position.y = 0.2;
    root.add(head);

    const skull = sph(1, SKIN, 28, 20);
    skull.scale.y = 1.1;
    head.add(skull);

    // Curly hair bumps
    const hb = sph(1, HAIR);
    hb.scale.set(1.06, 1.08, 1);
    hb.position.set(0, 0.22, -0.2);
    head.add(hb);

    for (let i = 0; i < 110; i++) {
      const y = 1 - (2 * (i + 0.5)) / 110;
      const rr = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      const p = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
      if (p.y > 0.2 && !(p.z > 0.5 && p.y < 0.72)) {
        const b = sph(0.3, HAIR, 10, 8);
        b.position.set(p.x * 1.02, p.y * 1.12, p.z * 1.02);
        head.add(b);
      }
    }

    // Long hair
    const back = sph(1, HAIR, 20, 14);
    back.scale.set(1.1, 1.5, 0.7);
    back.position.set(0, -0.6, -0.45);
    head.add(back);

    const locks = [];
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 6; i++) {
        const l = sph(0.27, HAIR, 10, 8);
        l.position.set(s * (1.0 + i * 0.015), 0.15 - i * 0.28, -0.08 - i * 0.04);
        l.userData.b = l.position.clone();
        head.add(l);
        if (s > 0 && i < 4) locks.push(l);
      }
    });

    for (let x = -0.56; x <= 0.57; x += 0.28) {
      const b = sph(0.24, HAIR, 10, 8);
      b.position.set(x, 0.82 - Math.abs(x) * 0.12, Math.sqrt(Math.max(0, 0.5 - x * x)) + 0.12);
      head.add(b);
    }

    // Ribbon bow (matches reference/RIBBON.png lowered ~15px)
    [[0.58, 1.16], [1.02, 1.00]].forEach((p) => {
      const w = sph(1, BOW, 10, 8);
      w.scale.set(0.26, 0.16, 0.1);
      w.rotation.z = 0.5;
      w.position.set(p[0], p[1], 0.59);
      head.add(w);
    });
    const knot = sph(0.1, BOW, 8, 6);
    knot.position.set(0.8, 1.08, 0.61);
    head.add(knot);

    [-1, 1].forEach((s) => {
      const e = sph(0.17, SKIN, 10, 8);
      e.scale.z = 0.6;
      e.position.set(s * 1.0, 0.05, 0);
      head.add(e);
    });

    const nose = sph(0.1, SKIN, 10, 8);
    nose.position.set(0, -0.1, 1.0);
    head.add(nose);

    const mouth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      INK
    );
    mouth.position.set(0, -0.42, 0.96);
    head.add(mouth);

    const eyes = [];
    const shines = [];
    const brows = [];

    [-1, 1].forEach((s) => {
      const g = new THREE.Group();
      g.position.set(s * 0.36, 0.1, 0.92);
      head.add(g);

      const e = sph(1, INK, 14, 12);
      e.scale.set(0.13, 0.21, 0.07);
      g.add(e);

      const sh = sph(0.035, WHITE, 6, 6);
      sh.position.set(0.04, 0.09, 0.08);
      g.add(sh);

      eyes.push(e);
      shines.push(sh);

      const br = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.05), INK);
      br.position.set(s * 0.38, 0.5, 0.83);
      br.rotation.z = -s * 0.12;
      br.userData.s = s;
      br.userData.rz = -s * 0.12;
      brows.push(br);
      head.add(br);

      const lash = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 0.04), INK);
      lash.position.set(s * 0.5, 0.27, 0.88);
      lash.rotation.z = s * 0.55;
      head.add(lash);
    });

    // Glasses
    const regularGlasses = new THREE.Group();
    [-1, 1].forEach((s) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.03, 8, 28), INK);
      rim.scale.y = 0.92;
      rim.position.set(s * 0.36, 0.1, 0.97);
      rim.rotation.y = s * 0.3;
      regularGlasses.add(rim);

      const tp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.8), INK);
      tp.position.set(s * 0.81, 0.12, 0.45);
      tp.rotation.y = -s * 0.5;
      regularGlasses.add(tp);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.035), INK);
    bridge.position.set(0, 0.14, 0.98);
    regularGlasses.add(bridge);
    head.add(regularGlasses);

    // Sunglasses (Cool retro wayfarer shades for Dress Me Up with crisp white borders)
    const sunglasses = new THREE.Group();
    const SG_FRAME = M(0x0a0a0c);
    const SG_LENS = M(0x060608);
    const SG_BORDER = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const SG_GLARE = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const sgTop = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.09, 0.08), SG_FRAME);
    sgTop.position.set(0, 0.25, 1.02);
    sunglasses.add(sgTop);

    // Crisp White Top Browline Accent Border for distinct outline in Bayer dithering
    const sgTopBorder = new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.03, 0.085), SG_BORDER);
    sgTopBorder.position.set(0, 0.295, 1.02);
    sunglasses.add(sgTopBorder);

    const sgBrd = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.06), SG_FRAME);
    sgBrd.position.set(0, 0.14, 1.03);
    sunglasses.add(sgBrd);

    [-1, 1].forEach((s) => {
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.07), SG_FRAME);
      rim.position.set(s * 0.36, 0.10, 1.01);
      rim.rotation.y = s * 0.08;
      sunglasses.add(rim);

      // Outer rim bottom border highlight
      const rimBorder = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.075), SG_BORDER);
      rimBorder.position.set(s * 0.36, -0.06, 1.01);
      rimBorder.rotation.y = s * 0.08;
      sunglasses.add(rimBorder);

      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.08), SG_LENS);
      lens.position.set(s * 0.36, 0.10, 1.02);
      lens.rotation.y = s * 0.08;
      sunglasses.add(lens);

      const glare = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.02), SG_GLARE);
      glare.position.set(s * 0.36 - 0.06, 0.12, 1.07);
      glare.rotation.z = 0.35;
      sunglasses.add(glare);

      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.82), SG_FRAME);
      temple.position.set(s * 0.84, 0.16, 0.48);
      temple.rotation.y = -s * 0.45;
      sunglasses.add(temple);

      // Temple top edge highlight
      const templeBorder = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 0.82), SG_BORDER);
      templeBorder.position.set(s * 0.84, 0.185, 0.48);
      templeBorder.rotation.y = -s * 0.45;
      sunglasses.add(templeBorder);
    });

    sunglasses.visible = false;
    head.add(sunglasses);

    // Cheeks
    const cheeks = [-1, 1].map((s) => {
      const c = sph(0.14, M(0xd98c8c), 8, 6);
      c.scale.z = 0.4;
      c.position.set(s * 0.56, -0.22, 0.82);
      c.visible = false;
      head.add(c);
      return c;
    });

    // Arms
    const L1 = 0.8;
    const L2 = 0.7;
    function mkArm(s) {
      const sh = new THREE.Group();
      sh.position.set(s * 1.3, -1.6, 0);
      root.add(sh);
      sh.add(sph(0.3, SWEATER, 10, 8));

      const u = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, L1, 10), SWEATER);
      u.position.y = -L1 / 2;
      sh.add(u);

      const el = new THREE.Group();
      el.position.y = -L1;
      sh.add(el);
      el.add(sph(0.24, SWEATER, 10, 8));

      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, L2, 10), SWEATER);
      f.position.y = -L2 / 2;
      el.add(f);

      // Prominent Hand with Palm & 5 Distinct Fingers
      const hand = new THREE.Group();
      hand.position.set(0, -L2, 0);
      el.add(hand);

      // Sweater cuff at sleeve opening
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.12, 12), SWEATER);
      cuff.position.y = -0.04;
      hand.add(cuff);

      // Wrist
      const wrist = sph(0.17, SKIN, 10, 8);
      wrist.position.y = -0.09;
      hand.add(wrist);

      // Palm
      const palm = sph(0.24, SKIN, 14, 12);
      palm.scale.set(1.05, 1.15, 0.55);
      palm.position.set(0, -0.22, 0);
      hand.add(palm);

      // Finger builder: knuckle sphere + tapered cylinder + rounded fingertip sphere
      const mkFinger = (len, rad, fx, fy, fz, rotZ, rotX = 0.06, rotY = 0) => {
        const fg = new THREE.Group();
        fg.position.set(fx, fy, fz);
        fg.rotation.set(rotX, rotY, rotZ);

        // Knuckle
        const knuckle = sph(rad * 1.12, SKIN, 8, 6);
        fg.add(knuckle);

        // Finger bone / cylinder
        const ph = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.9, rad, len, 8), SKIN);
        ph.position.y = -len / 2;
        fg.add(ph);

        // Fingertip
        const tip = sph(rad * 0.92, SKIN, 8, 6);
        tip.position.y = -len;
        fg.add(tip);

        return fg;
      };

      // 5 Distinct Fingers (Swapped right and left hands):
      // 1. Thumb (opposing, angled outward on lateral side s)
      const thumb = mkFinger(0.20, 0.085, s * 0.20, -0.18, 0.08, s * 0.72, 0.42, s * 0.18);
      hand.add(thumb);

      // 2. Index finger
      const index = mkFinger(0.28, 0.075, s * 0.12, -0.32, 0.02, s * 0.18, 0.12);
      hand.add(index);

      // 3. Middle finger (longest)
      const middle = mkFinger(0.32, 0.078, s * 0.03, -0.34, 0.01, s * 0.02, 0.1);
      hand.add(middle);

      // 4. Ring finger
      const ring = mkFinger(0.28, 0.074, -s * 0.07, -0.32, 0.0, -s * 0.15, 0.08);
      hand.add(ring);

      // 5. Pinky finger (shortest)
      const pinky = mkFinger(0.22, 0.068, -s * 0.16, -0.28, -0.01, -s * 0.32, 0.06);
      hand.add(pinky);

      return { s, sh, el, hand, fingers: { thumb, index, middle, ring, pinky }, p: { a1: 0.12, a2: 0.28, fx: 0, elX: 0, elZ: 0.16 } };
    }

    const armR = mkArm(-1);
    const armL = mkArm(1);

    // Shoulder Vanity Bag (Luxury structured vanity case slung gracefully over her left shoulder)
    const shoulderVanityBag = new THREE.Group();
    const BAG_BODY = M(0x181820);
    const BAG_TRIM = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const BAG_GOLD = new THREE.MeshBasicMaterial({ color: 0xf5d061 });

    // Main Structured Vanity Case Box
    const mainCase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.28), BAG_BODY);
    shoulderVanityBag.add(mainCase);

    // Crisp White Perimeter Outline / Piping Borders (High contrast for 1-bit Bayer dither)
    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.04, 0.30), BAG_TRIM);
    trimTop.position.y = 0.23;
    const trimBot = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.04, 0.30), BAG_TRIM);
    trimBot.position.y = -0.23;
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.30), BAG_TRIM);
    trimL.position.x = -0.29;
    const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.30), BAG_TRIM);
    trimR.position.x = 0.29;
    shoulderVanityBag.add(trimTop, trimBot, trimL, trimR);

    // Front Flap with Crisp White Lower Trim
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.05), M(0x282832));
    flap.position.set(0, 0.08, 0.15);
    const flapBorder = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.055), BAG_TRIM);
    flapBorder.position.set(0, -0.03, 0.15);
    shoulderVanityBag.add(flap, flapBorder);

    // Gold & White Metallic Turn-Lock Clasp
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.07), BAG_GOLD);
    clasp.position.set(0, -0.03, 0.17);
    const claspHole = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), INK);
    claspHole.position.set(0, -0.03, 0.20);
    shoulderVanityBag.add(clasp, claspHole);

    // Arch Top Handle
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 8, 20, Math.PI), BAG_TRIM);
    handle.position.set(0, 0.24, 0);
    shoulderVanityBag.add(handle);

    [-0.14, 0.14].forEach((hx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.015, 6, 12), BAG_GOLD);
      ring.position.set(hx, 0.24, 0);
      shoulderVanityBag.add(ring);
    });

    // Shoulder Strap looping over her left shoulder
    // Front strap segment running upward towards the shoulder
    const frontStrap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.035), BAG_TRIM);
    frontStrap.position.set(0.16, 0.52, 0.01);
    frontStrap.rotation.z = -0.28;
    shoulderVanityBag.add(frontStrap);

    // Back strap segment running up behind
    const backStrap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.035), BAG_TRIM);
    backStrap.position.set(0.14, 0.52, -0.08);
    backStrap.rotation.z = -0.30;
    shoulderVanityBag.add(backStrap);

    // Top shoulder rest pad on the shoulder
    const shoulderPad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), BAG_BODY);
    shoulderPad.position.set(0.28, 0.88, -0.02);
    const shoulderPadTrim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.15), BAG_TRIM);
    shoulderPadTrim.position.set(0.28, 0.88, -0.02);
    shoulderVanityBag.add(shoulderPad, shoulderPadTrim);

    // Position and angle of the vanity bag on her shoulder/upper torso
    shoulderVanityBag.position.set(0.85, -1.80, 0.44);
    shoulderVanityBag.rotation.set(0.06, -0.22, -0.08);
    shoulderVanityBag.visible = false;
    root.add(shoulderVanityBag);

    function setArm(a, t, k) {
      const p = a.p;
      p.a1 += (t.a1 - p.a1) * k;
      p.a2 += (t.a2 - p.a2) * k;
      p.fx += (t.fx - p.fx) * k;
      const targetElX = t.elX !== undefined ? t.elX : 0;
      const targetElZ = t.elZ !== undefined ? t.elZ : (t.a2 - t.a1);
      p.elX = p.elX !== undefined ? p.elX + (targetElX - p.elX) * k : targetElX;
      p.elZ = p.elZ !== undefined ? p.elZ + (targetElZ - p.elZ) * k : targetElZ;
      a.sh.rotation.set(p.fx, 0, a.s * p.a1);
      a.el.rotation.set(p.elX, 0, a.s * p.elZ);
    }

    const ac = (v) => Math.acos(Math.max(-1, Math.min(1, v)));
    function ik(s, tx, ty, fx) {
      const dx = Math.max((tx - s * 1.3) * s, -0.9);
      const dy = (ty + 1.6) / Math.cos(fx);
      const d = Math.max(0.5, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.03));
      let tt = Math.atan2(dx, -dy);
      if (tt < -Math.PI / 2) tt += 2 * Math.PI;
      return {
        a1: tt - ac((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)),
        a2: tt + ac((L2 * L2 + d * d - L1 * L1) / (2 * L2 * d)),
        fx,
      };
    }

    // Props
    const props = [];
    const cameraProp = new THREE.Group();
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.3), M(0xb0b0b0));
    cameraProp.add(cb);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.22, 12), INK);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.22;
    cameraProp.add(lens);
    cameraProp.position.set(0, -L2 - 0.2, 0.2);
    armR.el.add(cameraProp);
    props.push(cameraProp);

    const fing = new THREE.Group();
    [-1, 1].forEach((k) => {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 6), SKIN);
      f.position.set(k * 0.09, -L2 - 0.5, 0.02);
      f.rotation.z = k * 0.22;
      fing.add(f);
    });
    armL.el.add(fing);
    props.push(fing);

    const tongue = sph(1, M(0xe0707a), 8, 6);
    tongue.scale.set(0.09, 0.15, 0.04);
    tongue.position.set(0, -0.56, 0.95);
    head.add(tongue);
    props.push(tongue);

    const vein = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.04), INK);
      b.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0);
      b.rotation.z = a + Math.PI / 2;
      vein.add(b);
    }
    vein.position.set(0.9, 0.8, 1.15);
    head.add(vein);
    props.push(vein);

    const omouth = sph(1, INK, 16, 12);
    omouth.scale.set(0.12, 0.125, 0.05);
    omouth.position.set(0, -0.5, 0.96);
    head.add(omouth);
    props.push(omouth);

    const sweat = sph(0.1, WHITE, 8, 6);
    sweat.scale.y = 1.4;
    head.add(sweat);
    props.push(sweat);

    const hat = new THREE.Group();
    const HM = M(0x2d2d34);
    const CROWN_BORDER = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.45, 18), HM);
    crown.position.y = 0.22;
    const crownTopBorder = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.03, 18), CROWN_BORDER);
    crownTopBorder.position.y = 0.45;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.07, 24), HM);
    const brimBorder = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.025, 24), CROWN_BORDER);
    brimBorder.position.y = -0.04;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.12, 18), CROWN_BORDER);
    band.position.y = 0.08;
    hat.add(crown, crownTopBorder, brim, brimBorder, band);
    hat.visible = false;
    head.add(hat);

    let hatOn = false;
    let hatAt = 0;
    function placeHat(t) {
      const goal = new THREE.Vector3(0, 1.1, -0.05);
      const hw = armR.el.localToWorld(new THREE.Vector3(0, -L2 - 0.2, 0.15));
      head.worldToLocal(hw);
      const q = Math.max(0, Math.min(1, (t - 0.6) / 0.8));
      const e = q * q * (3 - 2 * q);
      hat.position.lerpVectors(hw, goal, e);
      hat.position.y += Math.sin(e * Math.PI) * 0.5;
      hat.scale.setScalar(0.5 + 0.5 * e);
      hat.rotation.set(-0.15 * e, 0, 0.5 * (1 - e) + 0.08 * e);
    }

    // Bayer Dithering
    function dither() {
      tg.clearRect(0, 0, W, H);
      tg.drawImage(r.domElement, 0, 0);
      const img = tg.getImageData(0, 0, W, H);
      const d = img.data;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          if (d[i + 3] < 128) {
            d[i + 3] = 0;
            continue;
          }
          const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
          const v = lum > (B[y & 7][x & 7] + 0.5) / 64;
          d[i] = v ? 251 : 11;
          d[i + 1] = v ? 251 : 11;
          d[i + 2] = v ? 248 : 11;
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    // Mouse & Inactivity Tracking
    const tar = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let over = false;
    let lastUserActivityTime = performance.now();

    const resetUserActivity = () => {
      lastUserActivityTime = performance.now();
    };

    const onPointerMove = (e) => {
      lastUserActivityTime = performance.now();
      const b = outCanvas.getBoundingClientRect();
      tar.x = Math.max(-1, Math.min(1, (e.clientX - (b.left + b.width / 2)) / (window.innerWidth / 2)));
      tar.y = Math.max(-1, Math.min(1, (e.clientY - (b.top + b.height * 0.3)) / (window.innerHeight / 2)));
      over = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    window.addEventListener('scroll', resetUserActivity, { passive: true });
    window.addEventListener('wheel', resetUserActivity, { passive: true });
    window.addEventListener('keydown', resetUserActivity, { passive: true });
    window.addEventListener('touchstart', resetUserActivity, { passive: true });
    window.addEventListener('touchmove', resetUserActivity, { passive: true });
    window.addEventListener('pointerdown', resetUserActivity, { passive: true });

    // Trick player
    const play = (trickName) => {
      if (!QUIPS[trickName]) return;
      setActiveTrick(trickName);
      transitionSpeech(QUIPS[trickName], false);

      if (trickName === 'hat') hatOn = false;
      animRef.current = { n: trickName, t0: performance.now(), done: false };

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        animRef.current = null;
        setActiveTrick(null);
        transitionSpeech(initialGreeting, false);
      }, (DURS[trickName] || 3) * 1000 + 1200);
    };

    playTrickRef.current = play;

    setPoseRef.current = (poseName, options = {}) => {
      if (!poseName) {
        clearTimeout(timerRef.current);
        animRef.current = null;
        setActiveTrick(null);
        if (options.hideBubble) {
          transitionSpeech('', true);
        } else if (options.speech) {
          transitionSpeech(options.speech, false);
        } else {
          transitionSpeech(initialGreeting, false);
        }
        return;
      }
      if (poseName && (poseName === 'point' || poseName === 'pointLeft' || poseName === 'explain' || poseName === 'travelLeft' || poseName === 'travelRight')) {
        if (wakeUpActiveRef.current) {
          wakeUpActiveRef.current = false;
          setWakeUpActive(false);
          clearTimeout(wakeUpTimeoutRef.current);
        }
      }
      setActiveTrick(poseName);
      const nextSpeech = options.speech || (QUIPS[poseName] ?? '');
      transitionSpeech(nextSpeech, !!options.hideBubble);
      animRef.current = {
        n: poseName,
        t0: animRef.current && animRef.current.n === poseName ? animRef.current.t0 : performance.now(),
        done: false,
        persistent: true,
        speech: options.speech || '',
        hideBubble: !!options.hideBubble,
        isSpeaking: options.isSpeaking !== undefined ? options.isSpeaking : (!options.hideBubble && !!options.speech),
        targetY: options.targetY !== undefined ? options.targetY : 0.05,
      };
    };

    updateTargetYRef.current = (y) => {
      if (
        animRef.current &&
        (animRef.current.n === 'point' ||
          animRef.current.n === 'pointLeft' ||
          animRef.current.n === 'explain')
      ) {
        animRef.current.targetY = y;
      }
    };

    // Direct Canvas Click
    const onCanvasClick = (e) => {
      const b = outCanvas.getBoundingClientRect();
      const fy = (e.clientY - b.top) / b.height;
      const fx = (e.clientX - b.left) / b.width;
      if (fy < 0.68 && Math.abs(fx - 0.5) < 0.25) {
        play('tuck');
      } else {
        play('wave');
      }
    };
    outCanvas.addEventListener('click', onCanvasClick);

    // Initial gentle wave like mascot.html once mascot has entered into view (~950ms)
    const introTimeout = setTimeout(() => {
      animRef.current = { n: 'wave', t0: performance.now(), done: false };
      transitionSpeech(initialGreeting, false);
    }, 950);

    // Animation Loop
    let smS = 0;
    let tkS = 1;
    let ryS = 0;
    let hyS = 0;
    const enterAt = performance.now();
    let nextBlink = performance.now() + 2500;
    let blinkT = 0;
    let wakeUpStart = 0;
    let animId = null;

    function frame(now) {
      cur.x += (tar.x - cur.x) * 0.1;
      cur.y += (tar.y - cur.y) * 0.1;

      // Natural living breathing cycle (~2.8 seconds per full inhale-exhale)
      const breathTime = (now - enterAt) * 0.0022;
      const breathCycle = Math.sin(breathTime);
      const breathExpand = (breathCycle + 1) * 0.5;

      // Gentle organic breathing heave & micro chin-tilt
      let dy = breathCycle * 0.04;
      let rz = 0;
      let rx = -0.015 * Math.sin(breathTime - 0.4);
      let mo = 0;
      let shut = 0;
      let sm = over && !(animRef.current && !animRef.current.done) ? 1 : 0.7;
      let tk = 1;
      let mw = 0;
      let ew = 0;
      let bw = over && !(animRef.current && !animRef.current.done) ? 0.25 : 0;
      let lk = 0;
      let ba = 0;
      let bl = 0;
      let hy = 0;
      let ry = 0;
      let gx = 0;
      let tR = { a1: 0.12 + 0.015 * breathExpand, a2: 0.28, fx: 0 };
      let tL = { a1: 0.12 + 0.015 * breathExpand, a2: 0.28, fx: 0 };

      // Organic chest & shoulder expansion on inhale
      torso.scale.set(
        1.0 + 0.035 * breathExpand,
        1.0 + 0.015 * breathExpand,
        0.5 * (1.0 + 0.07 * breathExpand)
      );
      collar.position.y = -1.52 + 0.02 * breathExpand;
      yoke.position.y = -1.6 + 0.02 * breathExpand;

      props.forEach((p) => (p.visible = false));
      mouth.visible = true;

      const anim = animRef.current;
      if (anim) {
        const t = (now - anim.t0) / 1000;
        const dur = DURS[anim.n] || 3;
        if (!anim.persistent && t > dur) {
          anim.done = true;
        } else if (anim.n === 'point' || anim.n === 'explain') {
          sm = 0.95;
          bw = 0.28;
          hy = 0.28; // head angled gracefully towards presentation text on the right
          ry = 0.44; // turned a little (~25 deg) in presenter pose to face the audience!
          gx = 0.05; // eyes looking over towards the text

          const isSpeaking = anim.isSpeaking !== undefined ? anim.isSpeaking : (!anim.hideBubble && !!anim.speech);

          if (isSpeaking) {
            // Subtle, cute talking mouth movement: gentle viseme flutter
            const syllable1 = Math.sin(t * 13.0);
            const syllable2 = Math.sin(t * 20.0);
            const viseme = Math.max(0, syllable1 * 0.6 + syllable2 * 0.4);
            mo = viseme * 0.65;
            rx = -0.04 + viseme * 0.015; // delicate micro-nod with speech
          } else {
            // Attentive presentation pose before speaking
            mo = 0;
            rx = -0.04;
          }

          const targetY = anim.targetY !== undefined ? anim.targetY : 0.05;
          const breath = Math.sin((now - anim.t0) * 0.003);
          const armPitch = -1.75 - targetY * 0.35 + 0.02 * breath;
          // Left arm (closer to the text on the right) gracefully gestures/points toward the paragraphs
          tL = { a1: 0.28, a2: 0.34, fx: armPitch };
          tR = { a1: 0.12, a2: 0.25, fx: 0.06 };
        } else if (anim.n === 'pointLeft') {
          sm = 0.95;
          bw = 0.28;
          hy = -0.28; // head angled gracefully towards project on the left
          ry = -0.44; // turned a little (~-25 deg) in presenter pose to face the audience!
          gx = -0.05; // eyes looking over towards the project on the left

          const isSpeaking = anim.isSpeaking !== undefined ? anim.isSpeaking : (!anim.hideBubble && !!anim.speech);

          if (isSpeaking) {
            // Subtle, cute talking mouth movement: gentle viseme flutter
            const syllable1 = Math.sin(t * 13.0);
            const syllable2 = Math.sin(t * 20.0);
            const viseme = Math.max(0, syllable1 * 0.6 + syllable2 * 0.4);
            mo = viseme * 0.65;
            rx = -0.04 + viseme * 0.015; // delicate micro-nod with speech
          } else {
            // Attentive presentation pose before speaking
            mo = 0;
            rx = -0.04;
          }

          const targetY = anim.targetY !== undefined ? anim.targetY : 0.05;
          const breath = Math.sin((now - anim.t0) * 0.003);
          const armPitch = -1.75 - targetY * 0.35 + 0.02 * breath;
          // Right arm (closer to the content on the left) gracefully gestures/points toward the project on the left
          tR = { a1: 0.28, a2: 0.34, fx: armPitch };
          tL = { a1: 0.12, a2: 0.25, fx: 0.06 };
        } else if (anim.n === 'travelLeft') {
          // Turning gently towards the left while waving arm during transition to left side
          ry = -0.55;
          hy = -0.10;
          sm = 0.9;
          bw = 0.25;
          const waveT = (now - anim.t0) * 0.009;
          tR = { a1: 2.3, a2: Math.PI + 0.38 * Math.sin(waveT), fx: 0.12 };
          tL = { a1: 0.18, a2: 0.35, fx: 0.08 };
          if (anim.speech && !anim.hideBubble) {
            const syllable1 = Math.sin(t * 13.0);
            const syllable2 = Math.sin(t * 20.0);
            const viseme = Math.max(0, syllable1 * 0.6 + syllable2 * 0.4);
            mo = viseme * 0.65;
            rx = -0.04 + viseme * 0.015;
          }
        } else if (anim.n === 'travelRight') {
          // Turning gently towards the right while waving arm during transition to right side
          ry = 0.55;
          hy = 0.10;
          sm = 0.9;
          bw = 0.25;
          const waveT = (now - anim.t0) * 0.009;
          tL = { a1: 2.3, a2: Math.PI + 0.38 * Math.sin(waveT), fx: 0.12 };
          tR = { a1: 0.18, a2: 0.35, fx: 0.08 };
          if (anim.speech && !anim.hideBubble) {
            const syllable1 = Math.sin(t * 13.0);
            const syllable2 = Math.sin(t * 20.0);
            const viseme = Math.max(0, syllable1 * 0.6 + syllable2 * 0.4);
            mo = viseme * 0.65;
            rx = -0.04 + viseme * 0.015;
          }
        } else if (anim.n === 'dance') {
          dy = Math.abs(Math.sin(t * 8)) * 0.15;
          rz = Math.sin(t * 4) * 0.12;
          mo = 0.7;
          sm = 1;
          shut = 0.45;
          bw = 0.5;
          tR = { a1: 2.3, a2: Math.PI + 0.5 * Math.sin(t * 8), fx: 0.1 };
          tL = { a1: 2.3, a2: Math.PI - 0.5 * Math.sin(t * 8), fx: 0.1 };
        } else if (anim.n === 'wave') {
          tR = { a1: 2.4, a2: Math.PI + 0.45 * Math.sin(t * 9), fx: 0.12 };
          sm = 1;
          mo = 0.25;
          bw = 0.3;
        } else if (anim.n === 'tuck') {
          tk = 0.25;
          if (t < 0.8) {
            tL = ik(1, 1.15, -0.35, 0.4);
          } else if (t < 1.7) {
            const q = (t - 0.8) / 0.9;
            tL = ik(1, 1.15 - 0.07 * q, -0.35 + 0.2 * q, 0.4);
          }
          lk = Math.max(0, Math.min(1, (t - 0.9) / 0.7)) * (1 - Math.max(0, Math.min(1, (t - 3) / 0.4)));
          sm = t > 1.7 ? 1 : 0.6;
          bw = 0.3;
          shut = t > 1.7 ? 0.4 : 0;
        } else if (anim.n === 'panic') {
          mouth.visible = false;
          omouth.visible = true;
          omouth.scale.set(0.12 + 0.012 * Math.sin(t * 20), 0.125 + 0.012 * Math.sin(t * 20), 0.05);
          sm = 0;
          shut = 1;
          bw = 1;
          ba = -0.7;
          dy = Math.abs(Math.sin(t * 22)) * 0.06;
          rz = Math.sin(t * 26) * 0.05;
          const w = Math.sin(t * 16);
          tR = { a1: 2.5, a2: Math.PI + 0.7 * w, fx: 0.1 };
          tL = { a1: 2.5, a2: Math.PI - 0.7 * w, fx: 0.1 };
          sweat.visible = true;
          sweat.position.set(-0.85, 0.95 - ((t * 1.2) % 1) * 0.8, 0.9);
        } else if (anim.n === 'sulk') {
          const k = 0.5 - 0.5 * Math.cos(t * 3);
          const pk = k * (0.4 + 0.6 * Math.min(1, t / 3.5));
          ry = 2.65;
          hy = -0.3 - 1.85 * pk;
          gx = -0.1 * pk;
          shut = 0.35;
          sm = 0;
          mw = -0.06;
          bw = -0.2;
          ba = 0.25;
        } else if (anim.n === 'angry') {
          bw = -0.6;
          ba = 0.8;
          shut = 0.3;
          sm = 0;
          mo = 0.15;
          mw = 0.06;
          bl = 1;
          rz = Math.sin(t * 35) * 0.035;
          rx = 0.08;
          vein.visible = true;
          vein.scale.setScalar(1 + 0.25 * Math.sin(t * 14));
        } else if (anim.n === 'photo') {
          sm = 1;
          bw = 0.3;
          rz = 0.1;
          cameraProp.visible = t > 0.3 && t < 2.7;
          fing.visible = t > 0.5 && t < 3.2;
          if (t < 2.7) tR = ik(-1, -1.4, -0.1, 0.35);
          if (t < 3.2) tL = ik(1, 1.15, -0.35, 0.4);
          if (t > 1.5 && !anim.fl) {
            anim.fl = 1;
            const f = flashRef.current;
            if (f) {
              f.style.transition = 'none';
              f.style.opacity = '0.9';
              requestAnimationFrame(() => {
                f.style.transition = 'opacity 0.7s';
                f.style.opacity = '0';
              });
            }
          }
        } else if (anim.n === 'dead') {
          shut = 1;
          sm = 0;
          mo = 0.35;
          mw = -0.06;
          bw = -0.1;
          ba = 0.2;
          rz = 0.4;
          rx = 0.2;
          dy = -0.18 + Math.sin(t * 2) * 0.02;
          tongue.visible = true;
          tL = ik(1, 0.45, -1.05, 0.15);
          tR = { a1: 0.2 + 0.1 * Math.sin(t * 2), a2: 0.4, fx: 0 };
        } else if (anim.n === 'hat') {
          if (t < 0.6) tR = ik(-1, -1.35, -0.2, 0.3);
          else if (t < 1.5) tR = ik(-1, -1.2 + 0.2 * (t - 0.6), -0.1 + 0.4 * (t - 0.6), 0.3);
          else if (t >= 2.5) tR = { a1: 2.4, a2: Math.PI + 0.45 * Math.sin((t - 2.5) * 9), fx: 0.12 };
          if (t > 1.4 && !hatOn) {
            hatOn = true;
            hatAt = now;
          }
          sm = t > 1.4 ? 1 : 0.7;
          bw = t > 1.4 ? 0.4 : 0.2;
          rz = t > 1.5 && t < 2.4 ? 0.08 : 0;
        } else if (anim.n === 'sneeze') {
          const p = t / 1.6;
          if (p < 0.6) {
            rx = -0.35 * (p / 0.6);
            mo = 0.8;
            shut = 0.6;
            bw = 0.8;
            sm = 0;
          } else {
            rx = 0.55 * (1 - (p - 0.6) / 0.4);
            mo = 0.9;
            shut = 1;
            bw = -0.4;
            sm = 0;
          }
        }
      }

      // Check Inactivity: If user hasn't interacted for >= 30 seconds, mascot falls asleep (only when idle, not while actively explaining/presenting)!
      const userIdleTime = now - lastUserActivityTime;
      const isPerformingTrick = anim && !anim.done && !anim.persistent;
      const isExplainingOrPresenting = anim && (anim.n === 'point' || anim.n === 'pointLeft' || anim.n === 'travelLeft' || anim.n === 'travelRight' || (!anim.hideBubble && !!anim.speech));
      const isSleeping = userIdleTime >= 30000 && !isPerformingTrick && !isExplainingOrPresenting && (now - enterAt > 3500) && !menuOpen;

      if (isSleeping !== sleepActiveRef.current) {
        if (!isSleeping && sleepActiveRef.current) {
          // Just woke up! Quick cute blink and wake-up awareness
          nextBlink = now + 150;
          wakeUpStart = now;
          wakeUpActiveRef.current = true;
          setWakeUpActive(true);
          clearTimeout(wakeUpTimeoutRef.current);
          wakeUpTimeoutRef.current = setTimeout(() => {
            wakeUpActiveRef.current = false;
            setWakeUpActive(false);
          }, 3500);
        }
        sleepActiveRef.current = isSleeping;
        setSleepActive(isSleeping);
      }

      if (isSleeping) {
        tk = 0; // stop tracking mouse pointer while sleeping

        // Peaceful deep snooze breathing cycle (~3.5 seconds per breath)
        const sleepTime = (userIdleTime - 30000) * 0.001;
        const sleepBreathe = Math.sin(sleepTime * 1.8);
        const sleepExpand = (sleepBreathe + 1) * 0.5;

        // Sleeping posture: head gently drooped forward & tilted to the side, nodding with breath
        rx = 0.30 + sleepBreathe * 0.035;
        rz = 0.22 + sleepBreathe * 0.015;
        ry = 0.06;
        hy = 0;
        gx = 0;
        shut = 1; // eyes completely closed in peaceful slumber
        bw = -0.15; // relaxed sleeping eyebrows
        ba = 0.05;
        sm = 0.35; // gentle, content sleeping smile
        mo = 0.05 + Math.max(0, sleepBreathe) * 0.07; // subtle sleeping mouth breathing
        dy = -0.05 + sleepBreathe * 0.035; // body rises and falls slowly with each breath

        // Deep breathing chest expansion
        torso.scale.set(
          1.0 + 0.045 * sleepExpand,
          1.0 + 0.02 * sleepExpand,
          0.5 * (1.0 + 0.09 * sleepExpand)
        );

        // Relaxed resting arms:
        tL = { a1: 0.18, a2: 0.38, fx: 0.14 };
        tR = { a1: 0.18, a2: 0.38, fx: 0.14 };
      }

      const isWakingUp = wakeUpActiveRef.current && !isSleeping && (!anim || anim.done);
      if (isWakingUp) {
        const wt = (now - wakeUpStart) * 0.001;
        sm = 1.0; // bright friendly smile
        bw = 0.35; // raised welcoming eyebrows
        hy = 0;
        ry = 0;

        // Friendly speech viseme mouth flutter as she speaks
        const syllable1 = Math.sin(wt * 14.0);
        const syllable2 = Math.sin(wt * 20.0);
        const viseme = Math.max(0, syllable1 * 0.6 + syllable2 * 0.4);
        mo = viseme * 0.60;
        rx = -0.03 + viseme * 0.02; // cheerful micro-nod with speech

        // Cheerful welcoming wave with her right arm
        const waveAngle = Math.sin(wt * 8.0);
        tR = { a1: 2.25, a2: Math.PI + 0.38 * waveAngle, fx: 0.12 };
        tL = { a1: 0.16, a2: 0.34, fx: 0.08 };
      }

      if (now > nextBlink) {
        blinkT = now;
        nextBlink = now + 2000 + Math.random() * 3000;
      }
      if (now - blinkT < 130) shut = 1;

      // Handle drag anticipation poses for Hat, Sunglasses, and Vanity Bag
      const isDraggingBag = dragAnticipationRef.current === 'bag' && !isSleeping;
      const isDraggingSunglasses = dragAnticipationRef.current === 'sunglasses' && !isSleeping;
      const isDraggingHat = dragAnticipationRef.current === 'hat' && !isSleeping;

      if (isDraggingBag) {
        // Welcoming open arms pose: she opens both arms wide to receive the vanity bag into her hand!
        tL = { a1: 1.15, a2: 0.88, fx: 0.35, elX: -0.15, elZ: 0.52 };
        tR = { a1: 1.15, a2: 0.88, fx: 0.35, elX: -0.15, elZ: 0.52 };
        sm = Math.max(sm, 0.95);
        rx = -0.06;
      } else if (isDraggingSunglasses) {
        // Lowers/opens her regular glasses down her nose and peeks eagerly to try on the sunglasses!
        regularGlasses.position.y = -0.18;
        regularGlasses.position.z = 0.12;
        regularGlasses.rotation.x = 0.24;
        shut = 0;
        ew = 0.28;
        sm = Math.max(sm, 0.9);
        rx = 0.08;
      } else if (isDraggingHat) {
        // Tilts head up expectantly looking up at the hat!
        rx = -0.22;
        shut = 0;
        ew = 0.20;
        sm = Math.max(sm, 0.9);
      } else if (!dressedAccessoriesRef.current.sunglasses) {
        regularGlasses.position.set(0, 0, 0);
        regularGlasses.rotation.set(0, 0, 0);
      }

      // If vanity bag is equipped and no overriding gesture (like pointing or sleep), left arm proudly holds the vanity bag forward
      const isHoldingBag = dressedAccessoriesRef.current.bag && !isSleeping && !isWakingUp && (!anim || anim.done || (anim.n !== 'point' && anim.n !== 'explain' && anim.n !== 'pointLeft' && anim.n !== 'wave' && anim.n !== 'travelLeft' && anim.n !== 'travelRight')) && !isDraggingBag;
      if (isHoldingBag) {
        tL = { a1: 0.34, a2: 0.85, fx: 0.42, elX: -0.18, elZ: 0.38 };
      }

      // While catching flying accessories or dragging onto mascot, look intently at the user's cursor!
      const isCatchWatching = (catchModeRef.current || !!dragAnticipationRef.current) && !isSleeping;
      if (isCatchWatching) {
        ry = 0;
        hy = 0;
        gx = 0;
        sm = Math.max(sm, 0.9);
        ew = Math.max(ew, 0.14);
        if (!isDraggingBag && anim && anim.n === 'wave') {
          tR = { a1: 0.14 + 0.015 * breathExpand, a2: 0.28, fx: 0.04 };
        }
      }

      smS += (sm - smS) * 0.2;
      shut = Math.max(shut, smS * 0.25);
      const trackTarget = isCatchWatching || !(anim && !anim.done) ? 1 : 0;
      tkS += (trackTarget - tkS) * 0.18;
      ryS += (ry - ryS) * 0.12;
      hyS += (hy - hyS) * 0.12;

      root.rotation.y = ryS;
      head.rotation.y = isSleeping ? ry : cur.x * (isCatchWatching ? 0.65 : 0.5) * tkS + hyS;
      head.rotation.x = isSleeping ? rx : cur.y * (isCatchWatching ? 0.38 : 0.3) * tkS + rx;
      head.rotation.z = rz + smS * 0.06;

      brows.forEach((b) => {
        b.position.y = 0.5 + bw * 0.1;
        b.rotation.z = b.userData.rz + b.userData.s * ba;
      });

      {
        const v = new THREE.Vector3(0, -1.1, 0).applyEuler(head.rotation);
        head.position.set(-v.x, -0.9 - v.y, -v.z);
      }

      setArm(
        armL,
        tL,
        isSleeping || isWakingUp
          ? 0.18
          : anim && (anim.n === 'point' || anim.n === 'explain')
          ? 0.25
          : anim && anim.n === 'travelRight'
          ? 0.35
          : 0.2
      );
      setArm(
        armR,
        tR,
        isSleeping || isWakingUp
          ? 0.25
          : anim && anim.n === 'pointLeft'
          ? 0.25
          : anim && (anim.n === 'wave' || anim.n === 'travelLeft')
          ? 0.35
          : 0.2
      );

      const isPointingRight = anim && (anim.n === 'point' || anim.n === 'explain') && !anim.done && !isSleeping && !isWakingUp;
      const isPointingLeft = anim && anim.n === 'pointLeft' && !anim.done && !isSleeping && !isWakingUp;

      // Arm closer to text on the right is armL (her left hand)
      if (armL.fingers) {
        if (isSleeping) {
          // Relaxed resting fingers in sleep
          armL.fingers.middle.rotation.x = THREE.MathUtils.lerp(armL.fingers.middle.rotation.x, 0.45, 0.15);
          armL.fingers.ring.rotation.x = THREE.MathUtils.lerp(armL.fingers.ring.rotation.x, 0.40, 0.15);
          armL.fingers.pinky.rotation.x = THREE.MathUtils.lerp(armL.fingers.pinky.rotation.x, 0.35, 0.15);
          armL.fingers.thumb.rotation.x = THREE.MathUtils.lerp(armL.fingers.thumb.rotation.x, 0.30, 0.15);
          armL.fingers.thumb.rotation.z = THREE.MathUtils.lerp(armL.fingers.thumb.rotation.z, 0.15, 0.15);
          armL.fingers.index.rotation.x = THREE.MathUtils.lerp(armL.fingers.index.rotation.x, 0.40, 0.15);

          armL.fingers.middle.scale.setScalar(1.0);
          armL.fingers.ring.scale.setScalar(1.0);
          armL.fingers.pinky.scale.setScalar(1.0);
          armL.fingers.thumb.scale.setScalar(1.0);
          armL.fingers.index.scale.set(1.0, 1.0, 1.0);

          armL.hand.rotation.x = THREE.MathUtils.lerp(armL.hand.rotation.x, 0, 0.15);
          armL.hand.rotation.y = THREE.MathUtils.lerp(armL.hand.rotation.y, 0, 0.15);
          armL.hand.rotation.z = THREE.MathUtils.lerp(armL.hand.rotation.z, 0, 0.15);
        } else if (isHoldingBag) {
          armL.hand.rotation.x = THREE.MathUtils.lerp(armL.hand.rotation.x, 0.15, 0.22);
          armL.hand.rotation.y = THREE.MathUtils.lerp(armL.hand.rotation.y, -0.18, 0.22);
          armL.hand.rotation.z = THREE.MathUtils.lerp(armL.hand.rotation.z, 0.12, 0.22);
          armL.fingers.middle.rotation.x = THREE.MathUtils.lerp(armL.fingers.middle.rotation.x, 0.85, 0.22);
          armL.fingers.ring.rotation.x = THREE.MathUtils.lerp(armL.fingers.ring.rotation.x, 0.85, 0.22);
          armL.fingers.pinky.rotation.x = THREE.MathUtils.lerp(armL.fingers.pinky.rotation.x, 0.80, 0.22);
          armL.fingers.index.rotation.x = THREE.MathUtils.lerp(armL.fingers.index.rotation.x, 0.75, 0.22);
          armL.fingers.thumb.rotation.x = THREE.MathUtils.lerp(armL.fingers.thumb.rotation.x, 0.55, 0.22);
          armL.fingers.thumb.rotation.z = THREE.MathUtils.lerp(armL.fingers.thumb.rotation.z, 0.25, 0.22);
        } else {
          armL.hand.rotation.x = THREE.MathUtils.lerp(armL.hand.rotation.x, 0, 0.22);
          const curl = isPointingRight ? 2.15 : 0;
          const thumbCurl = isPointingRight ? 1.45 : 0;
          const curledScale = isPointingRight ? 0.60 : 1.0;
          const indexScaleY = isPointingRight ? 1.42 : 1.0;
          const indexScaleXZ = isPointingRight ? 1.15 : 1.0;

          armL.fingers.middle.rotation.x = THREE.MathUtils.lerp(armL.fingers.middle.rotation.x, isPointingRight ? curl : 0.10, 0.22);
          armL.fingers.ring.rotation.x = THREE.MathUtils.lerp(armL.fingers.ring.rotation.x, isPointingRight ? curl * 1.05 : 0.08, 0.22);
          armL.fingers.pinky.rotation.x = THREE.MathUtils.lerp(armL.fingers.pinky.rotation.x, isPointingRight ? curl * 1.10 : 0.06, 0.22);
          armL.fingers.thumb.rotation.x = THREE.MathUtils.lerp(armL.fingers.thumb.rotation.x, isPointingRight ? thumbCurl : 0.42, 0.22);
          armL.fingers.thumb.rotation.z = THREE.MathUtils.lerp(armL.fingers.thumb.rotation.z, isPointingRight ? -0.35 : 0.72, 0.22);

          // Curled fingers shrink slightly into the palm to form a clean tight fist
          armL.fingers.middle.scale.setScalar(curledScale);
          armL.fingers.ring.scale.setScalar(curledScale);
          armL.fingers.pinky.scale.setScalar(curledScale);
          armL.fingers.thumb.scale.setScalar(curledScale);

          // ONLY the Index finger extends straight out pointing towards the paragraphs
          armL.fingers.index.rotation.x = THREE.MathUtils.lerp(armL.fingers.index.rotation.x, isPointingRight ? -0.05 : 0.12, 0.22);
          armL.fingers.index.rotation.z = THREE.MathUtils.lerp(armL.fingers.index.rotation.z, isPointingRight ? 0 : 0.18, 0.22);
          armL.fingers.index.scale.set(indexScaleXZ, indexScaleY, indexScaleXZ);

          armL.hand.rotation.z = THREE.MathUtils.lerp(armL.hand.rotation.z, isPointingRight ? 0.28 : 0, 0.22);
          armL.hand.rotation.y = THREE.MathUtils.lerp(armL.hand.rotation.y, isPointingRight ? -0.20 : 0, 0.22);
        }
      }

      // Arm closer to content on the left is armR (her right hand)
      if (armR.fingers) {
        if (isSleeping) {
          // Relaxed resting fingers in sleep
          armR.fingers.middle.rotation.x = THREE.MathUtils.lerp(armR.fingers.middle.rotation.x, 0.45, 0.15);
          armR.fingers.ring.rotation.x = THREE.MathUtils.lerp(armR.fingers.ring.rotation.x, 0.40, 0.15);
          armR.fingers.pinky.rotation.x = THREE.MathUtils.lerp(armR.fingers.pinky.rotation.x, 0.35, 0.15);
          armR.fingers.thumb.rotation.x = THREE.MathUtils.lerp(armR.fingers.thumb.rotation.x, 0.30, 0.15);
          armR.fingers.thumb.rotation.z = THREE.MathUtils.lerp(armR.fingers.thumb.rotation.z, -0.15, 0.15);
          armR.fingers.index.rotation.x = THREE.MathUtils.lerp(armR.fingers.index.rotation.x, 0.40, 0.15);

          armR.fingers.middle.scale.setScalar(1.0);
          armR.fingers.ring.scale.setScalar(1.0);
          armR.fingers.pinky.scale.setScalar(1.0);
          armR.fingers.thumb.scale.setScalar(1.0);
          armR.fingers.index.scale.set(1.0, 1.0, 1.0);

          armR.hand.rotation.x = THREE.MathUtils.lerp(armR.hand.rotation.x, 0, 0.15);
          armR.hand.rotation.y = THREE.MathUtils.lerp(armR.hand.rotation.y, 0, 0.15);
          armR.hand.rotation.z = THREE.MathUtils.lerp(armR.hand.rotation.z, 0, 0.15);
        } else {
          armR.hand.rotation.x = THREE.MathUtils.lerp(armR.hand.rotation.x, 0, 0.22);
          const curl = isPointingLeft ? 2.15 : 0;
          const thumbCurl = isPointingLeft ? 1.45 : 0;
          const curledScale = isPointingLeft ? 0.60 : 1.0;
          const indexScaleY = isPointingLeft ? 1.42 : 1.0;
          const indexScaleXZ = isPointingLeft ? 1.15 : 1.0;

          armR.fingers.middle.rotation.x = THREE.MathUtils.lerp(armR.fingers.middle.rotation.x, isPointingLeft ? curl : 0.10, 0.22);
          armR.fingers.ring.rotation.x = THREE.MathUtils.lerp(armR.fingers.ring.rotation.x, isPointingLeft ? curl * 1.05 : 0.08, 0.22);
          armR.fingers.pinky.rotation.x = THREE.MathUtils.lerp(armR.fingers.pinky.rotation.x, isPointingLeft ? curl * 1.10 : 0.06, 0.22);
          armR.fingers.thumb.rotation.x = THREE.MathUtils.lerp(armR.fingers.thumb.rotation.x, isPointingLeft ? thumbCurl : 0.42, 0.22);
          armR.fingers.thumb.rotation.z = THREE.MathUtils.lerp(armR.fingers.thumb.rotation.z, isPointingLeft ? 0.35 : -0.72, 0.22);

          armR.fingers.middle.scale.setScalar(curledScale);
          armR.fingers.ring.scale.setScalar(curledScale);
          armR.fingers.pinky.scale.setScalar(curledScale);
          armR.fingers.thumb.scale.setScalar(curledScale);

          armR.fingers.index.rotation.x = THREE.MathUtils.lerp(armR.fingers.index.rotation.x, isPointingLeft ? -0.05 : 0.12, 0.22);
          armR.fingers.index.rotation.z = THREE.MathUtils.lerp(armR.fingers.index.rotation.z, isPointingLeft ? 0 : -0.18, 0.22);
          armR.fingers.index.scale.set(indexScaleXZ, indexScaleY, indexScaleXZ);

          armR.hand.rotation.z = THREE.MathUtils.lerp(armR.hand.rotation.z, isPointingLeft ? -0.28 : 0, 0.22);
          armR.hand.rotation.y = THREE.MathUtils.lerp(armR.hand.rotation.y, isPointingLeft ? 0.20 : 0, 0.22);
        }
      }
      root.updateMatrixWorld(true);

      // Dress Me Up Accessories visibility
      const isDressedSunglasses = !!dressedAccessoriesRef.current.sunglasses;
      sunglasses.visible = isDressedSunglasses;
      regularGlasses.visible = !isDressedSunglasses;

      if (shoulderVanityBag) {
        shoulderVanityBag.visible = !!dressedAccessoriesRef.current.bag;
      }

      const isDressedHat = !!dressedAccessoriesRef.current.hat;
      hat.visible = isDressedHat || hatOn || !!(anim && anim.n === 'hat' && !anim.done);
      if (anim && anim.n === 'hat' && !anim.done) {
        placeHat((now - anim.t0) / 1000);
      } else if (isDressedHat) {
        hat.position.set(0, 1.1, -0.05);
        hat.scale.set(1, 1, 1);
        hat.rotation.set(-0.06, 0, 0.06);
      }

      if (!isDressedHat && hatOn && !(anim && anim.n === 'hat' && !anim.done) && now - hatAt > 6000) {
        const u = (now - hatAt - 6000) / 500;
        if (u >= 1) hatOn = false;
        else {
          hat.position.y = 1.1 + u * 1.3;
          hat.rotation.z = u * 2.5;
          hat.scale.setScalar(1 - u * 0.4);
        }
      }

      locks.forEach((l, i) => {
        const b = l.userData.b;
        const a = lk * (1 - i * 0.15);
        l.position.set(b.x * (1 - 0.12 * a), b.y + 0.04 * a, b.z + (-0.5 - b.z) * a);
      });

      cheeks.forEach((c) => (c.visible = isSleeping || smS > 0.3 || bl > 0));
      root.position.y = dy - Math.pow(1 - Math.min(1, (now - enterAt) / 1000), 3) * 2.6;

      eyes.forEach((e, i) => {
        e.scale.y = 0.21 * (1 - 0.9 * shut) * (1 + ew);
        if (isSleeping) {
          e.position.set(0, -0.04, 0);
          shines[i].position.set(0.04, 0.02, 0.08);
        } else {
          const exScale = isCatchWatching ? 0.05 : 0.03;
          const eyScale = isCatchWatching ? 0.055 : 0.04;
          e.position.set(cur.x * exScale * tkS + gx, cur.y * eyScale * tkS, 0);
          shines[i].position.set(0.04 + gx + cur.x * exScale * tkS, 0.09 + cur.y * eyScale * tkS, 0.08);
        }
        shines[i].visible = shut < 0.5;
      });

      mouth.position.y = -0.42 + smS * 0.02 - mo * 0.015;
      mouth.scale.set(0.20 + mo * 0.03 + smS * 0.08 + mw, 0.07 + mo * 0.12 + smS * 0.05, 0.05);

      r.render(scene, cam);
      dither();
      animId = requestAnimationFrame(frame);
    }

    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(introTimeout);
      clearTimeout(timerRef.current);
      clearTimeout(wakeUpTimeoutRef.current);
      if (popTimeoutRef.current) {
        clearTimeout(popTimeoutRef.current);
        popTimeoutRef.current = null;
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('scroll', resetUserActivity);
      window.removeEventListener('wheel', resetUserActivity);
      window.removeEventListener('keydown', resetUserActivity);
      window.removeEventListener('touchstart', resetUserActivity);
      window.removeEventListener('touchmove', resetUserActivity);
      window.removeEventListener('pointerdown', resetUserActivity);
      outCanvas.removeEventListener('click', onCanvasClick);
      r.dispose();
    };
  }, [initialGreeting]);

  return (
    <div
      ref={containerRef}
      onContextMenu={handleContextMenu}
      className={`relative select-none flex flex-col items-center w-full ${className}`}
      style={{ WebkitTapHighlightColor: 'transparent', outline: 'none' }}
    >
      {/* Screen flash for camera photo trick */}
      <div
        ref={flashRef}
        className="fixed inset-0 bg-white opacity-0 pointer-events-none z-50 transition-opacity"
      />

      {/* Speech Bubble Area - Fluid baseline so mascot fits shorter laptop viewports cleanly */}
      <div className="w-full flex items-end justify-center min-h-[82px] sm:min-h-[96px] lg:min-h-[clamp(76px,11vh,114px)] pb-2 sm:pb-3 pointer-events-auto">
        {menuOpen ? (
          /* Tricks Bubble replacing the text bubble - 4 and 4 columns */
          <div
            ref={menuRef}
            className={`z-30 w-full max-w-[calc(100vw-2rem)] sm:max-w-[330px] bg-paper text-ink border-[3px] border-ink rounded-2xl p-2.5 sm:p-3 shadow-[5px_5px_0_#0b0b0c] animate-in fade-in zoom-in-95 duration-150 ${
              align === 'left'
                ? 'speech-bubble-left translate-x-3 sm:translate-x-[40px] md:translate-x-[60px]'
                : 'speech-bubble -translate-x-3 sm:-translate-x-[76px] md:-translate-x-[92px] lg:-translate-x-[108px]'
            }`}
          >
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
              {TRICKS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setMenuOpen(false);
                    if (playTrickRef.current) playTrickRef.current(t.id);
                  }}
                  className={`text-xs sm:text-sm font-semibold rounded-lg py-1.5 px-2 text-center transition-colors active:scale-95 ${
                    activeTrick === t.id
                      ? 'bg-ink text-paper'
                      : 'text-ink hover:bg-ink hover:text-paper'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        ) : sleepActive ? (
          /* Sleeping Zzz Bubble */
          <div
            className={`z-20 ${
              align === 'left'
                ? 'translate-x-3 sm:translate-x-[40px] md:translate-x-[60px]'
                : '-translate-x-3 sm:-translate-x-[76px] md:-translate-x-[92px]'
            }`}
          >
            <div
              className={`px-5 py-2.5 text-center text-base sm:text-lg md:text-xl font-bold font-mono tracking-widest bg-paper text-ink border-[2.5px] border-ink bubble-pop-open ${
                align === 'left' ? 'speech-bubble-left' : 'speech-bubble'
              }`}
              style={{
                transformOrigin:
                  align === 'left'
                    ? 'clamp(52px, 15vw, 77px) 100%'
                    : 'calc(100% - clamp(52px, 15vw, 77px)) 100%',
              }}
            >
              <span className="inline-block animate-pulse">z</span>{' '}
              <span className="inline-block animate-pulse delay-100">z</span>{' '}
              <span className="inline-block animate-pulse delay-200">Z</span>...
            </div>
          </div>
        ) : wakeUpActive ? (
          /* Wake-up Greeting Bubble */
          <div
            className={`z-20 ${
              align === 'left'
                ? 'translate-x-3 sm:translate-x-[40px] md:translate-x-[60px]'
                : '-translate-x-3 sm:-translate-x-[76px] md:-translate-x-[92px] lg:-translate-x-[108px]'
            }`}
          >
            <div
              className={`px-4 py-2.5 sm:px-6 sm:py-3.5 md:px-7 md:py-4 max-w-[calc(100vw-2rem)] sm:max-w-[420px] md:max-w-[480px] text-center text-xs sm:text-base md:text-lg font-bold leading-snug tracking-tight bg-paper text-ink border-[3px] border-ink bubble-pop-open ${
                align === 'left' ? 'speech-bubble-left' : 'speech-bubble'
              }`}
              style={{
                transformOrigin:
                  align === 'left'
                    ? 'clamp(52px, 15vw, 77px) 100%'
                    : 'calc(100% - clamp(52px, 15vw, 77px)) 100%',
              }}
            >
              <span className="block">
                Oh you are back, let move around
              </span>
            </div>
          </div>
        ) : (bubbleVisible || popState === 'popping-off') && speech ? (
          /* Default Mode: Pop-off when text changes, then pop-open with next text! */
          <div
            className={`z-20 ${
              align === 'left'
                ? 'translate-x-3 sm:translate-x-[40px] md:translate-x-[60px]'
                : '-translate-x-3 sm:-translate-x-[76px] md:-translate-x-[92px] lg:-translate-x-[108px]'
            }`}
          >
            <div
              key={speech}
              className={`px-4 py-2.5 sm:px-6 sm:py-3.5 md:px-7 md:py-4 max-w-[calc(100vw-2rem)] sm:max-w-[420px] md:max-w-[480px] text-center text-xs sm:text-base md:text-lg font-bold leading-snug tracking-tight ${
                align === 'left' ? 'speech-bubble-left' : 'speech-bubble'
              } ${
                popState === 'popping-off'
                  ? 'bubble-pop-off pointer-events-none'
                  : 'bubble-pop-open'
              }`}
              style={{
                transformOrigin:
                  align === 'left'
                    ? 'clamp(52px, 15vw, 77px) 100%'
                    : 'calc(100% - clamp(52px, 15vw, 77px)) 100%',
              }}
            >
              <span
                className="block"
                dangerouslySetInnerHTML={{
                  __html: speech.replace(/<b>/g, '<b class="text-ink font-extrabold">'),
                }}
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Pure Mascot Canvas - Scaled & Right-Click to open Tricks Bubble */}
      <div className="relative w-full">
        <canvas
          ref={canvasRef}
          onContextMenu={handleContextMenu}
          className="mascot-pixel-canvas block w-full aspect-[224/180] max-h-[72vh] sm:max-h-[78vh] md:max-h-[82vh] object-contain cursor-pointer outline-none focus:outline-none ring-0 select-none"
          style={{
            imageRendering: 'pixelated',
            WebkitTapHighlightColor: 'transparent',
            outline: 'none',
            userSelect: 'none',
          }}
          title="Left-click to interact! Right-click for tricks."
        />
      </div>
    </div>
  );
});

export default AditiMascot;
