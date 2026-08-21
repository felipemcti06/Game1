import { useCallback, useEffect, useRef, useState } from 'react';
import GameOverlays from '../components/GameOverlays.jsx';
import {
  INVULN_MS,
  MAX_ITEMS,
  START_LIVES,
  TREASURE_POINTS,
  aabb,
  clamp,
  createItem,
  itemBox,
  playerBox,
  spawnIntervalForScore,
} from './constants.js';
import { startLoop } from './loop.js';

const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD']);

function createWorld(width, height) {
  const unit = Math.min(width, height);
  const playerSize = unit * 0.14;
  const ground = Math.max(56, height * 0.13);
  return {
    width,
    height,
    ground,
    player: {
      x: width / 2 - playerSize / 2,
      y: height - ground - playerSize * 0.72,
      width: playerSize,
      height: playerSize,
      speed: unit * 0.72,
    },
    items: [],
    pops: [],
    spawnAcc: 0.4,
    invulnUntil: 0,
    shake: 0,
    time: 0,
  };
}

function playTone(ctxRef, freq, duration, type = 'sine') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Som é opcional; o jogo continua sem áudio.
  }
}

function drawScene(ctx, world, now) {
  const { width, height, player, items, pops, shake, invulnUntil } = world;
  const ox = shake ? (Math.random() - 0.5) * shake : 0;
  const oy = shake ? (Math.random() - 0.5) * shake : 0;

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(ox, oy);

  ctx.font =
    'bold 48px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const item of items) {
    ctx.font = `${item.width}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.fillText(item.emoji, item.x + item.width / 2, item.y + item.height / 2);
  }

  const blinking = now < invulnUntil && Math.floor(now / 120) % 2 === 0;
  if (!blinking) {
    const bob = Math.sin(world.time * 8) * 3;
    ctx.font = `${player.width}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.ellipse(
      player.x + player.width / 2,
      player.y + player.height * 0.92,
      player.width * 0.28,
      player.height * 0.08,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = '#14532d';
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillText(
      '👧',
      player.x + player.width / 2,
      player.y + player.height / 2 + bob,
    );
  }

  for (const pop of pops) {
    ctx.globalAlpha = Math.max(pop.life, 0);
    ctx.font = `bold ${28 + (1 - pop.life) * 10}px Fredoka, sans-serif`;
    ctx.fillStyle = pop.kind === 'treasure' ? '#d97706' : '#be123c';
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

export default function Game() {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const worldRef = useRef(null);
  const keysRef = useRef(new Set());
  const holdRef = useRef({ left: false, right: false });
  const audioRef = useRef(null);
  const phaseRef = useRef('start');
  const scoreRef = useRef(0);
  const livesRef = useRef(START_LIVES);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(START_LIVES);
  const [phase, setPhase] = useState('start');
  const [leftPressed, setLeftPressed] = useState(false);
  const [rightPressed, setRightPressed] = useState(false);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const prev = worldRef.current;
    const next = createWorld(rect.width, rect.height);
    if (prev) {
      const ratioX = next.width / (prev.width || next.width);
      next.player.x = clamp(prev.player.x * ratioX, 0, next.width - next.player.width);
      next.items = prev.items.map((item) => ({
        ...item,
        x: item.x * ratioX,
      }));
      next.spawnAcc = prev.spawnAcc;
      next.invulnUntil = prev.invulnUntil;
      next.time = prev.time;
    }
    worldRef.current = next;
  }, []);

  const resetRun = useCallback(() => {
    const wrap = wrapRef.current;
    const rect = wrap?.getBoundingClientRect() ?? { width: 1280, height: 800 };
    worldRef.current = createWorld(rect.width, rect.height);
    scoreRef.current = 0;
    livesRef.current = START_LIVES;
    setScore(0);
    setLives(START_LIVES);
  }, []);

  const beginGame = useCallback(() => {
    resetRun();
    phaseRef.current = 'playing';
    setPhase('playing');
  }, [resetRun]);

  const endGame = useCallback(() => {
    phaseRef.current = 'over';
    setPhase('over');
    holdRef.current = { left: false, right: false };
    setLeftPressed(false);
    setRightPressed(false);
  }, []);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    resize();
    const observer = new ResizeObserver(resize);
    if (wrapRef.current) observer.observe(wrapRef.current);
    window.addEventListener('orientationchange', resize);
    const preventScroll = (event) => event.preventDefault();
    document.addEventListener('touchmove', preventScroll, { passive: false });
    return () => {
      observer.disconnect();
      window.removeEventListener('orientationchange', resize);
      document.removeEventListener('touchmove', preventScroll);
    };
  }, [resize]);

  useEffect(() => {
    const onDown = (event) => {
      if (LEFT_KEYS.has(event.code)) {
        event.preventDefault();
        keysRef.current.add('left');
        setLeftPressed(true);
      }
      if (RIGHT_KEYS.has(event.code)) {
        event.preventDefault();
        keysRef.current.add('right');
        setRightPressed(true);
      }
      if (event.code === 'Enter' || event.code === 'Space') {
        if (phaseRef.current !== 'playing') {
          event.preventDefault();
          beginGame();
        }
      }
    };
    const onUp = (event) => {
      if (LEFT_KEYS.has(event.code)) {
        keysRef.current.delete('left');
        setLeftPressed(false);
      }
      if (RIGHT_KEYS.has(event.code)) {
        keysRef.current.delete('right');
        setRightPressed(false);
      }
    };
    window.addEventListener('keydown', onDown, { passive: false });
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [beginGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let lastHud = { score: 0, lives: START_LIVES };

    const stop = startLoop((dt, now) => {
      const world = worldRef.current;
      if (!world) return;
      world.time += dt;
      world.shake = Math.max(0, world.shake - dt * 28);

      if (phaseRef.current === 'playing') {
        const movingLeft =
          holdRef.current.left || keysRef.current.has('left');
        const movingRight =
          holdRef.current.right || keysRef.current.has('right');
        let vx = 0;
        if (movingLeft) vx -= world.player.speed;
        if (movingRight) vx += world.player.speed;
        world.player.x = clamp(
          world.player.x + vx * dt,
          8,
          world.width - world.player.width - 8,
        );

        world.spawnAcc += dt;
        const interval = spawnIntervalForScore(scoreRef.current);
        if (world.spawnAcc >= interval && world.items.length < MAX_ITEMS) {
          world.spawnAcc = 0;
          world.items.push(
            createItem(world.width, world.height, scoreRef.current),
          );
        }

        const kept = [];
        for (const item of world.items) {
          item.y += item.vy * dt;
          if (item.y > world.height) continue;

          if (aabb(playerBox(world.player), itemBox(item))) {
            if (item.kind === 'treasure') {
              scoreRef.current += TREASURE_POINTS;
              playTone(audioRef, 880, 0.12, 'triangle');
              world.pops.push({
                x: item.x + item.width / 2,
                y: item.y,
                text: `+${TREASURE_POINTS}`,
                kind: 'treasure',
                life: 1,
              });
            } else if (now >= world.invulnUntil) {
              livesRef.current -= 1;
              world.invulnUntil = now + INVULN_MS;
              world.shake = 10;
              playTone(audioRef, 160, 0.22, 'sawtooth');
              if (typeof navigator.vibrate === 'function') navigator.vibrate(70);
              world.pops.push({
                x: item.x + item.width / 2,
                y: item.y,
                text: 'Ops!',
                kind: 'obstacle',
                life: 1,
              });
              if (livesRef.current <= 0) {
                livesRef.current = 0;
                endGame();
              }
            }
            continue;
          }
          kept.push(item);
        }
        world.items = kept;
      }

      world.pops = world.pops
        .map((pop) => ({ ...pop, y: pop.y - 40 * dt, life: pop.life - dt * 1.4 }))
        .filter((pop) => pop.life > 0);

      drawScene(ctx, world, now);

      if (scoreRef.current !== lastHud.score) {
        lastHud.score = scoreRef.current;
        setScore(scoreRef.current);
      }
      if (livesRef.current !== lastHud.lives) {
        lastHud.lives = livesRef.current;
        setLives(livesRef.current);
      }
    });

    return stop;
  }, [endGame]);

  const onHoldLeft = (pressed) => {
    holdRef.current.left = pressed;
    setLeftPressed(pressed);
  };

  const onHoldRight = (pressed) => {
    holdRef.current.right = pressed;
    setRightPressed(pressed);
  };

  return (
    <div className="game-sky relative h-[100dvh] w-[100dvw] overflow-hidden">
      <div className="cloud left-[-8rem] top-[12%] h-12 w-28 opacity-80" style={{ animationDuration: '32s' }} />
      <div className="cloud left-[-12rem] top-[22%] h-16 w-40 opacity-70" style={{ animationDuration: '40s', animationDelay: '-12s' }} />
      <div className="cloud left-[-6rem] top-[8%] h-10 w-24 opacity-90" style={{ animationDuration: '26s', animationDelay: '-6s' }} />

      <div ref={wrapRef} className="absolute inset-0">
        <canvas ref={canvasRef} className="absolute inset-0 z-10 h-full w-full" />
        <div className="grass-strip pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[13%] min-h-14" />
        <GameOverlays
          score={score}
          lives={lives}
          phase={phase}
          leftPressed={leftPressed}
          rightPressed={rightPressed}
          onHoldLeft={onHoldLeft}
          onHoldRight={onHoldRight}
          onStart={beginGame}
          onRestart={beginGame}
        />
      </div>
    </div>
  );
}
