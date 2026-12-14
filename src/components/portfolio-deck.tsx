"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { MediaLightbox, SlideContent, slideMotion, type LightboxSelection } from "@/components/slides";
import { portfolio } from "@/data/portfolio";

const slides = [
  { id: "intro", label: "Intro" },
  { id: "highlights", label: "Trip" },
  { id: "photos", label: "Photos" },
  { id: "certificate", label: "Certificate" },
  { id: "journal", label: "Journal" },
  { id: "reflection", label: "Reflection" }
] as const;

type SoundEffect = "page" | "click";

export function PortfolioDeck() {
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [zoomIntroExit, setZoomIntroExit] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxSelection | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);
  const wheelGestureActive = useRef(false);
  const wheelDirection = useRef(0);
  const wheelTimer = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const playSound = useCallback((effect: SoundEffect) => {
    if (!soundEnabled) return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;

    let context = audioContextRef.current;
    if (!context || context.state === "closed") {
      context = new AudioContextConstructor();
      audioContextRef.current = context;
    }
    if (context.state === "suspended") void context.resume();

    const now = context.currentTime;
    const gain = context.createGain();
    gain.connect(context.destination);

    if (effect === "page") {
      const duration = 0.24;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) {
        samples[index] = Math.random() * 2 - 1;
      }

      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(650, now + duration);
      filter.Q.value = 0.7;
      source.buffer = buffer;
      source.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.start(now);
      source.stop(now + duration);
      return;
    }

    const oscillator = context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(720, now);
    oscillator.frequency.exponentialRampToValueAtTime(480, now + 0.055);
    oscillator.connect(gain);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.018, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    oscillator.start(now);
    oscillator.stop(now + 0.07);
  }, [soundEnabled]);

  const goTo = useCallback((nextIndex: number) => {
    const boundedIndex = Math.max(0, Math.min(slides.length - 1, nextIndex));
    if (boundedIndex === activeIndexRef.current) return;
    const previousIndex = activeIndexRef.current;
    playSound("page");
    setDirection(boundedIndex > previousIndex ? 1 : -1);
    setZoomIntroExit(previousIndex === 0 && boundedIndex > previousIndex && !reducedMotion);
    activeIndexRef.current = boundedIndex;
    setActiveIndex(boundedIndex);
  }, [playSound, reducedMotion]);

  const step = useCallback((offset: number) => {
    goTo(activeIndexRef.current + offset);
  }, [goTo]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && lightbox) {
        playSound("click");
        setLightbox(null);
        return;
      }
      if (lightbox) {
        if (lightbox.kind !== "certificate" && event.key === "ArrowLeft") {
          event.preventDefault();
          const items = lightbox.kind === "photo" ? portfolio.photos : portfolio.handwrittenNotes;
          playSound("click");
          setLightbox({
            kind: lightbox.kind,
            index: (lightbox.index - 1 + items.length) % items.length
          });
        }
        if (lightbox.kind !== "certificate" && event.key === "ArrowRight") {
          event.preventDefault();
          const items = lightbox.kind === "photo" ? portfolio.photos : portfolio.handwrittenNotes;
          playSound("click");
          setLightbox({
            kind: lightbox.kind,
            index: (lightbox.index + 1) % items.length
          });
        }
        return;
      }
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(event.key)) {
        event.preventDefault();
        step(1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) {
        event.preventDefault();
        step(-1);
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(slides.length - 1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, lightbox, playSound, step]);

  const restartWheelTimer = useCallback(() => {
    if (wheelTimer.current) window.clearTimeout(wheelTimer.current);
    wheelTimer.current = window.setTimeout(() => {
      wheelGestureActive.current = false;
      wheelDirection.current = 0;
      wheelTimer.current = null;
    }, 550);
  }, []);

  const handleWheel = useCallback((event: globalThis.WheelEvent) => {
    if (lightbox) return;
    const target = event.target;
    const scrollArea = target instanceof Element ? target.closest<HTMLElement>("[data-slide-scroll]") : null;
    const direction = Math.sign(event.deltaY);
    let canScrollWithinArea = false;
    if (scrollArea && scrollArea.scrollHeight > scrollArea.clientHeight + 2) {
      const atTop = scrollArea.scrollTop <= 0;
      const atBottom = scrollArea.scrollTop + scrollArea.clientHeight >= scrollArea.scrollHeight - 2;
      canScrollWithinArea = event.deltaY < 0 ? !atTop : !atBottom;
    }

    if (wheelGestureActive.current && direction !== 0 && direction !== wheelDirection.current) {
      wheelGestureActive.current = false;
    }

    if (wheelGestureActive.current) {
      if (!canScrollWithinArea) event.preventDefault();
      restartWheelTimer();
      return;
    }

    if (Math.abs(event.deltaY) < 28) return;
    wheelGestureActive.current = true;
    wheelDirection.current = direction;
    restartWheelTimer();
    if (canScrollWithinArea) return;

    event.preventDefault();
    step(event.deltaY > 0 ? 1 : -1);
  }, [lightbox, restartWheelTimer, step]);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    deck.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      deck.removeEventListener("wheel", handleWheel);
      if (wheelTimer.current) window.clearTimeout(wheelTimer.current);
    };
  }, [handleWheel]);

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (lightbox) {
      touchStart.current = null;
      return;
    }
    if (!touchStart.current) return;
    const touch = event.changedTouches[0];
    const deltaY = touchStart.current.y - touch.clientY;
    const deltaX = touchStart.current.x - touch.clientX;
    touchStart.current = null;
    if (Math.abs(deltaY) < 48 || Math.abs(deltaY) < Math.abs(deltaX) * 1.2) return;

    const target = event.target;
    const scrollArea = target instanceof Element ? target.closest<HTMLElement>("[data-slide-scroll]") : null;
    if (scrollArea && scrollArea.scrollHeight > scrollArea.clientHeight + 2) {
      const atTop = scrollArea.scrollTop <= 0;
      const atBottom = scrollArea.scrollTop + scrollArea.clientHeight >= scrollArea.scrollHeight - 2;
      if (deltaY > 0 ? !atBottom : !atTop) return;
    }
    step(deltaY > 0 ? 1 : -1);
  }

  const currentSlide = slides[activeIndex];

  return (
    <div
      ref={deckRef}
      className="relative h-dvh w-full overflow-hidden bg-paper text-ink"
      onTouchStart={(event) => {
        if (lightbox) return;
        const touch = event.touches[0];
        touchStart.current = { x: touch.clientX, y: touch.clientY };
      }}
      onTouchEnd={handleTouchEnd}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-36 -top-40 h-[28rem] w-[28rem] rounded-full bg-white/80 blur-3xl" />
        <div className="absolute -bottom-48 -left-36 h-[30rem] w-[30rem] rounded-full bg-[#f6efeb]/70 blur-3xl" />
      </div>

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7 lg:px-16">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft text-lg text-accent">✳</span>
          <span className="text-sm font-semibold tracking-tight">{portfolio.trip.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:block">{portfolio.trip.program} / Field notes</span>
          <button
            type="button"
            onClick={() => setSoundEnabled((enabled) => !enabled)}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-2 text-xs text-muted shadow-sm transition hover:border-accent/40 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              {soundEnabled ? <path d="M15.5 8.5a5 5 0 0 1 0 7m2.8-9.8a9 9 0 0 1 0 12.6" /> : <path d="m16 9 5 6m0-6-5 6" />}
            </svg>
            <span className="hidden sm:inline">{soundEnabled ? "Sound on" : "Sound off"}</span>
          </button>
        </div>
      </header>

      <div className="absolute inset-0 z-10 overflow-hidden" style={{ perspective: 1200, transformStyle: "preserve-3d" }}>
        <AnimatePresence mode="wait" custom={{ direction, zoomIntroExit }} initial={false}>
          <motion.main
            key={currentSlide.id}
            custom={{ direction, zoomIntroExit }}
            variants={slideMotion}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute inset-0 flex min-h-0 items-center px-5 pb-28 pt-20 sm:px-10 sm:pb-32 sm:pt-24 lg:px-16"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div data-slide-scroll className="slide-scroll mx-auto h-full min-h-0 w-full max-w-7xl overflow-y-auto overscroll-contain">
              <div className="flex min-h-full flex-col justify-center px-1 py-5">
                <SlideContent
                  slideId={currentSlide.id}
                  openLightbox={(selection) => {
                    playSound("click");
                    setLightbox(selection);
                  }}
                />
              </div>
            </div>
          </motion.main>
        </AnimatePresence>
      </div>

      <nav aria-label="Slide navigation" className="absolute bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-line/80 bg-white/90 px-2 py-2 shadow-[0_12px_42px_rgba(17,24,39,0.12)] backdrop-blur-xl sm:bottom-6 sm:gap-3 sm:px-3">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={activeIndex === 0}
          aria-label="Previous slide"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
        >
          ←
        </button>
        <div className="flex items-center gap-1" role="group" aria-label="Choose slide">
          {slides.map((slide, index) => (
            <button
              type="button"
              key={slide.id}
              onClick={() => goTo(index)}
              aria-label={`Go to slide ${index + 1}: ${slide.label}`}
              aria-current={index === activeIndex ? "step" : undefined}
              className={`grid h-8 min-w-7 place-items-center rounded-full px-1.5 font-mono text-[9px] transition-all duration-300 sm:min-w-8 sm:text-[10px] ${
                index === activeIndex
                  ? "bg-ink text-white"
                  : "text-muted hover:bg-paper hover:text-ink"
              }`}
            >
              {String(index + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
        <span aria-live="polite" className="hidden min-w-[3.6rem] font-mono text-[10px] text-muted min-[480px]:block">
          {String(activeIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={activeIndex === slides.length - 1}
          aria-label="Next slide"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-white transition hover:bg-[#bd654a] disabled:cursor-not-allowed disabled:opacity-35"
        >
          →
        </button>
      </nav>

      <MediaLightbox
        selection={lightbox}
        onClose={() => {
          playSound("click");
          setLightbox(null);
        }}
        onMediaChange={(offset) => {
          playSound("click");
          if (lightbox?.kind === "photo") {
            setLightbox({ kind: "photo", index: (lightbox.index + offset + portfolio.photos.length) % portfolio.photos.length });
          } else if (lightbox?.kind === "note") {
            setLightbox({ kind: "note", index: (lightbox.index + offset + portfolio.handwrittenNotes.length) % portfolio.handwrittenNotes.length });
          }
        }}
      />
    </div>
  );
}
