"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants
} from "framer-motion";
import { portfolio } from "@/data/portfolio";
import { TiltCard } from "@/components/tilt-card";

export type LightboxSelection =
  | { kind: "photo"; index: number }
  | { kind: "note"; index: number }
  | { kind: "certificate"; index: number };

type SlideContentProps = {
  slideId: string;
  openLightbox: (selection: LightboxSelection) => void;
};

const revealContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.075, delayChildren: 0.12 }
  }
};

const revealItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
  }
};

function MaskedTitle({
  lines,
  className = ""
}: {
  lines: string[];
  className?: string;
}) {
  return (
    <motion.h1
      aria-label={lines.join(" ")}
      variants={revealContainer}
      initial="hidden"
      animate="visible"
      className={`font-semibold tracking-[-0.075em] text-ink ${className}`}
    >
      {lines.map((line, lineIndex) => (
        <span key={`${line}-${lineIndex}`} aria-hidden="true" className="block overflow-hidden pb-[0.16em] -mb-[0.16em]">
          {line.split(" ").map((word, wordIndex) => (
            <span key={`${word}-${wordIndex}`} className="mr-[0.22em] inline-block align-bottom">
              <motion.span variants={revealItem} className="inline-block">
                {word}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </motion.h1>
  );
}

function SlideKicker({ number, children }: { number: string; children: string }) {
  return (
    <div className="mb-5 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
      <span className="text-accent">{number}</span>
      <span className="h-px w-8 bg-line" />
      <span>{children}</span>
    </div>
  );
}

function SlideHeading({
  number,
  kicker,
  lines
}: {
  number: string;
  kicker: string;
  lines: string[];
}) {
  return (
    <div className="mb-7">
      <SlideKicker number={number}>{kicker}</SlideKicker>
      <MaskedTitle lines={lines} className="text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.94]" />
    </div>
  );
}

function IntroSlide() {
  const reducedMotion = useReducedMotion();
  return (
    <section className="relative flex min-h-[min(66dvh,640px)] flex-col justify-between py-6 sm:py-10" aria-label="Portfolio introduction">
      <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        <span className="h-2 w-2 rounded-full bg-accent" />
        {portfolio.trip.program} <span className="text-line">/</span> Field notes
      </div>
      <div className="grid flex-1 items-center gap-8 py-8 md:grid-cols-[1.35fr_0.75fr] md:gap-8 lg:gap-12">
        <div className="relative z-10">
          <MaskedTitle
            lines={["Educational", "Trip Portfolio"]}
            className="max-w-5xl text-[clamp(3rem,8vw,7rem)] leading-[0.86]"
          />
          <motion.p
            variants={revealItem}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.5 }}
            className="mt-7 max-w-xl text-base leading-7 text-muted sm:mt-10 sm:text-lg"
          >
            {portfolio.trip.tagline}
          </motion.p>
        </div>
        <motion.figure
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.8, delay: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[20rem] md:mx-0 md:justify-self-end"
        >
          <div className="relative aspect-[16/9] overflow-hidden rounded-[1.8rem] border border-line bg-white p-2 shadow-[0_24px_70px_rgba(17,24,39,0.12)] md:aspect-[4/5]">
            <Image
              src="/images/trip/jairosoft-cover.jpg"
              alt="Jairosoft Inc. building framed by green trees on a sunny day"
              fill
              priority
              sizes="(max-width: 1023px) 90vw, 38vw"
              className="rounded-[1.35rem] object-cover"
            />
          </div>
          <figcaption className="mt-3 flex items-center justify-between gap-3 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted sm:text-[10px]">
            <span>Jairosoft Inc.</span>
            <span>First stop / 01</span>
          </figcaption>
        </motion.figure>
      </div>
      <div className="flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-2xl font-medium tracking-tight sm:text-3xl">{portfolio.trip.name}</p>
        <p className="text-sm text-muted">{portfolio.trip.school} <span className="mx-2 text-line">/</span> {portfolio.trip.program}</p>
      </div>
    </section>
  );
}

function HighlightsSlide() {
  const facts = [
    ["Destination", portfolio.trip.location],
    ["Date", portfolio.trip.date],
    ["Program", portfolio.trip.program],
    ["School", portfolio.trip.school]
  ];

  return (
    <section aria-label="Trip highlights">
      <SlideHeading number="01" kicker="A day beyond the classroom" lines={["Learning out", "in the world."]} />
      <motion.p
        variants={revealItem}
        initial="hidden"
        animate="visible"
        className="max-w-3xl text-lg leading-8 text-muted sm:text-xl sm:leading-9"
      >
        {portfolio.trip.purpose}
      </motion.p>
      <motion.div
        variants={revealContainer}
        initial="hidden"
        animate="visible"
        className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4"
      >
        {facts.map(([label, value], index) => (
          <motion.div
            variants={revealItem}
            key={label}
            className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_30px_rgba(17,24,39,0.035)] sm:p-6"
          >
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">0{index + 1} / {label}</p>
            <p className="text-sm font-medium leading-6 text-ink">{value}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

function PhotosSlide({ openLightbox }: SlideContentProps) {
  return (
    <section aria-label="Trip photo gallery">
      <SlideHeading number="02" kicker="Collected moments" lines={["The day,", "in snapshots."]} />
      <div className="grid grid-cols-2 gap-3 pb-3 sm:grid-cols-3 sm:gap-4">
        {portfolio.photos.map((photo, index) => (
          <TiltCard
            key={photo.src}
            onClick={() => openLightbox({ kind: "photo", index })}
            aria-label={`View photo: ${photo.caption}`}
            className="relative h-[clamp(10rem,24vh,14rem)] overflow-hidden sm:h-[clamp(12rem,27vh,17rem)]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 48vw, 32vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-5">
              <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/75">{photo.tag}</p>
              <p className="text-sm font-medium sm:text-base">{photo.caption}</p>
            </div>
            <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/60 bg-white/80 text-sm text-ink opacity-0 transition-opacity group-hover:opacity-100">↗</span>
          </TiltCard>
        ))}
      </div>
    </section>
  );
}

function CertificateSlide({ openLightbox }: SlideContentProps) {
  const certificate = portfolio.certificates[0];
  return (
    <section aria-label="Educational trip certificate">
      <SlideHeading number="03" kicker="Proof of presence" lines={["Kept on", "record."]} />
      <div className="mx-auto grid max-w-4xl items-center gap-7 md:grid-cols-[1.2fr_0.8fr] md:gap-12">
        <TiltCard
          onClick={() => openLightbox({ kind: "certificate", index: 0 })}
          aria-label={`View ${certificate.title}`}
          className="relative aspect-[4/3] overflow-hidden p-3 sm:p-5"
        >
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#f2f1ed]">
            <Image
              src={certificate.thumbnail}
              alt={certificate.alt}
              fill
              sizes="(max-width: 768px) 90vw, 55vw"
              className="object-contain p-2"
            />
          </div>
          <span className="absolute bottom-5 right-5 grid h-10 w-10 place-items-center rounded-full bg-accent text-white shadow-lg transition-transform group-hover:scale-105">↗</span>
        </TiltCard>
        <div className="space-y-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">{certificate.description}</p>
          <h2 className="text-3xl font-medium tracking-[-0.055em] sm:text-4xl">{certificate.title}</h2>
          <p className="max-w-sm text-sm leading-7 text-muted">A keepsake from a day of learning, discovery, and new perspectives.</p>
          <button
            type="button"
            onClick={() => openLightbox({ kind: "certificate", index: 0 })}
            className="inline-flex items-center gap-3 rounded-full border border-line bg-white px-5 py-3 text-sm font-medium shadow-sm transition-all hover:border-accent/40 hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            View certificate <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function JournalSlide({ openLightbox }: SlideContentProps) {
  return (
    <section aria-label="Trip journal">
      <SlideHeading number="04" kicker="Notes from the day" lines={["One day out", "of the ordinary."]} />
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="space-y-0">
          {portfolio.journal.map((entry, index) => (
            <motion.article
              variants={revealItem}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.07 }}
              key={entry.time}
              className="grid grid-cols-[76px_1fr] gap-4 border-t border-line py-4 sm:grid-cols-[100px_1fr] sm:py-5"
            >
              <div>
                <p className="font-mono text-[13px] text-ink sm:text-sm">{entry.time}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted sm:text-[11px]">{entry.period}</p>
              </div>
              <div>
                <h3 className="text-lg font-medium tracking-tight sm:text-xl">{entry.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted sm:text-base sm:leading-7">{entry.text}</p>
              </div>
            </motion.article>
          ))}
        </div>
        <div className="grid grid-cols-1 justify-items-center gap-8 self-start">
          {portfolio.handwrittenNotes.map((note, index) => (
            <figure key={note.src} className="w-full min-w-0 max-w-[16rem]">
              <TiltCard
                onClick={() => openLightbox({ kind: "note", index })}
                aria-label={`View handwritten note: ${note.caption}`}
                className="relative aspect-[4/5] overflow-hidden p-2 sm:p-3"
              >
                <Image src={note.src} alt={note.alt} fill sizes="(max-width: 768px) 45vw, 25vw" className="object-contain p-2" />
              </TiltCard>
              <figcaption className="relative mt-3 font-mono text-[10px] uppercase leading-5 tracking-wider text-muted sm:text-[11px]">{note.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReflectionSlide({ openLightbox }: Pick<SlideContentProps, "openLightbox">) {
  const photoIndex = portfolio.photos.length - 1;
  const closingPhoto = portfolio.photos[photoIndex];

  return (
    <section aria-label="Reflection and key learnings">
      <div className="mb-7 grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div>
          <SlideKicker number="05">What came home with me</SlideKicker>
          <MaskedTitle lines={["The takeaways", "that stick."]} className="text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.94]" />
        </div>
        <figure className="mx-auto w-full max-w-[15rem] lg:mx-0 lg:-translate-x-40">
          <TiltCard
            onClick={() => openLightbox({ kind: "photo", index: photoIndex })}
            aria-label={`View trip photo: ${closingPhoto.caption}`}
            className="relative aspect-[4/3] overflow-hidden p-2"
          >
            <Image
              src={closingPhoto.src}
              alt="A student taking a selfie beside the PLDT Vitro sign"
              fill
              sizes="(max-width: 768px) 90vw, 240px"
              className="rounded-[1.1rem] object-cover"
            />
          </TiltCard>
          <figcaption className="mt-2 px-1 font-mono text-[9px] uppercase tracking-wider text-muted">{closingPhoto.caption}</figcaption>
        </figure>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {portfolio.learnings.map((learning, index) => (
          <motion.article
            variants={revealItem}
            initial="hidden"
            animate="visible"
            transition={{ delay: index * 0.08 }}
            key={learning.number}
            className="flex min-h-[190px] flex-col rounded-2xl border border-line bg-white p-5 shadow-[0_8px_30px_rgba(17,24,39,0.04)] sm:min-h-[220px] sm:p-7"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-accent">{learning.number}</span>
              <span aria-hidden="true" className="text-2xl font-light text-accent">✳</span>
            </div>
            <div className="mt-8">
              <h3 className="text-xl font-medium leading-tight tracking-[-0.045em] sm:text-2xl">{learning.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{learning.text}</p>
            </div>
          </motion.article>
        ))}
      </div>
      <div className="mt-8 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xl font-medium tracking-tight">{portfolio.trip.closingLine}</p>
        <p className="text-xs text-muted">{portfolio.trip.name} <span className="mx-2 text-line">/</span> {portfolio.trip.school} <span className="mx-2 text-line">/</span> {portfolio.trip.year}</p>
      </div>
    </section>
  );
}

export function SlideContent({ slideId, openLightbox }: SlideContentProps) {
  switch (slideId) {
    case "intro":
      return <IntroSlide />;
    case "highlights":
      return <HighlightsSlide />;
    case "photos":
      return <PhotosSlide openLightbox={openLightbox} slideId={slideId} />;
    case "certificate":
      return <CertificateSlide openLightbox={openLightbox} slideId={slideId} />;
    case "journal":
      return <JournalSlide openLightbox={openLightbox} slideId={slideId} />;
    default:
      return <ReflectionSlide openLightbox={openLightbox} />;
  }
}

export function MediaLightbox({
  selection,
  onClose,
  onMediaChange
}: {
  selection: LightboxSelection | null;
  onClose: () => void;
  onMediaChange: (offset: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  const media = selection
    ? selection.kind === "photo"
      ? {
          kind: "photo" as const,
          src: portfolio.photos[selection.index].src,
          alt: portfolio.photos[selection.index].alt,
          caption: portfolio.photos[selection.index].caption,
          type: "image" as const
        }
      : selection.kind === "note"
        ? {
            kind: "note" as const,
            src: portfolio.handwrittenNotes[selection.index].src,
            alt: portfolio.handwrittenNotes[selection.index].alt,
            caption: portfolio.handwrittenNotes[selection.index].caption,
            type: "image" as const
          }
      : {
          kind: "certificate" as const,
          src: portfolio.certificates[selection.index].file,
          alt: portfolio.certificates[selection.index].alt,
          caption: portfolio.certificates[selection.index].title,
          description: portfolio.certificates[selection.index].description,
          type: portfolio.certificates[selection.index].type
        }
    : null;

  return (
    <AnimatePresence>
      {selection && media && (
        <motion.div
          key="media-lightbox"
          data-lightbox="open"
          role="dialog"
          aria-modal="true"
          aria-label={media.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 grid place-items-center bg-ink/75 p-4 backdrop-blur-md sm:p-8"
        >
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, scale: 0.96, rotateX: 3 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97, rotateX: -2 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-5xl rounded-3xl border border-white/20 bg-white p-3 shadow-2xl sm:p-5"
            style={{ perspective: 1200 }}
          >
            <button type="button" onClick={onClose} aria-label="Close image viewer" className="absolute right-5 top-5 z-10 grid h-10 w-10 place-items-center rounded-full border border-line bg-white/90 text-xl shadow-sm hover:bg-white">×</button>
            <div className="relative grid h-[min(76dvh,760px)] place-items-center overflow-hidden rounded-2xl bg-[#f3f4f6]">
              {media.kind === "certificate" && media.type === "pdf" ? (
                <iframe src={media.src} title={media.caption} className="h-full w-full border-0" />
              ) : (
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  priority
                  sizes="(max-width: 768px) 95vw, 90vw"
                  className="object-contain p-2 sm:p-4"
                />
              )}
              {media.kind !== "certificate" && (
                <>
                  <button type="button" onClick={() => onMediaChange(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-white/90 text-xl shadow-sm hover:bg-white">←</button>
                  <button type="button" onClick={() => onMediaChange(1)} aria-label="Next image" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-white/90 text-xl shadow-sm hover:bg-white">→</button>
                </>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 px-2 pt-4 text-sm">
              <p className="font-medium">{media.caption}</p>
              <p className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted">
                {selection.kind === "certificate"
                  ? media.kind === "certificate" ? media.description : ""
                  : `${String(selection.index + 1).padStart(2, "0")} / ${String(selection.kind === "photo" ? portfolio.photos.length : portfolio.handwrittenNotes.length).padStart(2, "0")}`}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type SlideMotionContext = {
  direction: number;
  zoomIntroExit: boolean;
};

export const slideMotion = {
  initial: ({ direction }: SlideMotionContext) => ({
    opacity: 0,
    x: direction > 0 ? 56 : -56,
    rotateY: direction > 0 ? 5 : -5,
    rotateX: direction > 0 ? -1.5 : 1.5,
    scale: 0.975
  }),
  animate: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    rotateX: 0,
    scale: 1,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
  },
  exit: ({ direction, zoomIntroExit }: SlideMotionContext) => zoomIntroExit
    ? {
        opacity: 0,
        x: -28,
        z: 90,
        rotateY: -9,
        rotateX: 2,
        scale: 1.12,
        transition: { duration: 0.58, ease: [0.4, 0, 1, 1] }
      }
    : {
        opacity: 0,
        x: direction > 0 ? -38 : 38,
        rotateY: direction > 0 ? -3 : 3,
        rotateX: direction > 0 ? 1 : -1,
        scale: 0.985,
        transition: { duration: 0.42, ease: [0.4, 0, 1, 1] }
      }
} satisfies Variants;
