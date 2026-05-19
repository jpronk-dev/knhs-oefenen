"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from "framer-motion";
import Image from "next/image";

const SANS: React.CSSProperties = { fontFamily: "var(--font-open-sans)" };
const ease = [0.25, 0.1, 0.25, 1] as const;
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, ease, delay },
});
const ORANGE = "#e87b00";
const SECTION_PAD = "clamp(80px, 14vw, 200px) clamp(24px, 8vw, 120px)";
const COL_GAP = "clamp(32px, 6vw, 120px)";

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);
  return isMobile;
}

// ─── Chips ────────────────────────────────────────────────────────────────────

function Chips({
  items,
  activeIndex = 0,
  onChipClick,
}: {
  items: string[];
  activeIndex?: number;
  onChipClick?: (i: number) => void;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "40px" }}>
      {items.map((label, i) => (
        <span
          key={label}
          onClick={() => onChipClick?.(i)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "14px 20px",
            borderRadius: "40px",
            fontSize: "15px",
            fontWeight: i === activeIndex ? 700 : 600,
            ...SANS,
            border: i === activeIndex ? "none" : "1px solid #e3ecf1",
            color: i === activeIndex ? ORANGE : "#171e22",
            background: i === activeIndex ? "#fff4e6" : "#ffffff",
            transition: "all 0.25s ease",
            lineHeight: "20px",
            cursor: onChipClick ? "pointer" : "default",
            userSelect: "none",
          }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

// ─── Multi-screen scroll section ──────────────────────────────────────────────

function MultiScreenScrollSection({
  title,
  description,
  screens,
  flip = false,
}: {
  title: string;
  description: string;
  screens: { chip: string; image: string }[];
  flip?: boolean;
}) {
  const isMobile = useIsMobile();
  const outerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (isMobile) return;
    setActiveIndex(Math.min(Math.floor(v * screens.length), screens.length - 1));
  });

  const scrollToIndex = (i: number) => {
    if (!outerRef.current) return;
    const elTop = outerRef.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: elTop + (i / screens.length) * outerRef.current.offsetHeight, behavior: "smooth" });
  };

  const handleChipClick = (i: number) => {
    if (isMobile) setActiveIndex(i);
    else scrollToIndex(i);
  };

  const phoneCol = (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeIndex}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
        style={{ flexShrink: 0, display: "flex", justifyContent: "center" }}
      >
        <Image
          src={screens[activeIndex].image}
          alt={screens[activeIndex].chip}
          width={430}
          height={900}
          style={isMobile
            ? { width: "72%", height: "auto", display: "block", margin: "0 auto" }
            : { height: "min(680px, 80vh)", width: "auto", display: "block" }
          }
        />
      </motion.div>
    </AnimatePresence>
  );

  const textBlock = (
    <div style={{
      flex: "1 0 0",
      minWidth: 0,
      maxWidth: isMobile ? "100%" : "540px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    }}>
      <h2 style={{ margin: 0, fontSize: isMobile ? "26px" : "32px", fontWeight: 700, color: "#0a0a0a", lineHeight: 1.1, ...SANS }}>
        {title}
      </h2>
      <p style={{ margin: 0, fontSize: isMobile ? "16px" : "20px", lineHeight: 1.7, color: "#515d63", fontWeight: 400, ...SANS }}>
        {description}
      </p>
      <Chips items={screens.map((s) => s.chip)} activeIndex={activeIndex} onChipClick={handleChipClick} />
    </div>
  );

  return (
    <div ref={outerRef} style={{ position: "relative", height: isMobile ? "auto" : `${screens.length * 100}vh` }}>
      {isMobile ? (
        <section style={{ background: "#ffffff", padding: "80px 20px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
            {textBlock}
            {phoneCol}
          </div>
        </section>
      ) : (
        <div style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px clamp(24px, 8vw, 120px)",
          boxSizing: "border-box",
          background: "#ffffff",
        }}>
          <div style={{
            maxWidth: "1200px",
            width: "100%",
            display: "flex",
            flexDirection: flip ? "row-reverse" : "row",
            alignItems: "center",
            gap: COL_GAP,
            flexWrap: "wrap",
            justifyContent: "center",
          }}>
            {textBlock}
            {phoneCol}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionDivider() {
  return <div style={{ height: "1px", background: "#EBEBEB", margin: "0 clamp(24px, 8vw, 120px)" }} />;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const isMobile = useIsMobile();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imageScale = useTransform(scrollYProgress, [0, 1], [0.85, 1.08]);
  const heroPadX = useTransform(scrollYProgress, [0, 1], [200, 120]);
  const { scrollYProgress: pageProgress } = useScroll();

  return (
    <main style={{ background: "#ffffff" }}>

      {/* Nav */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid #EBEBEB",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px", height: "56px", overflow: "hidden",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Image src="/knhs-icon.png" alt="KNHS" width={32} height={32} style={{ width: "32px", height: "32px", borderRadius: "8px" }} />
          <Image src="/logo.png" alt="Zalt" width={60} height={24} style={{ height: "18px", width: "auto" }} />
        </div>
        <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#8A8A8E", ...SANS }}>
          Design concept
        </span>
        <motion.div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          height: "2px", background: ORANGE, scaleX: pageProgress, transformOrigin: "0% 0%",
        }} />
      </nav>

      {/* Hero */}
      <section ref={heroRef} style={{
        padding: "72px 0 64px", textAlign: "center",
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        <motion.div {...fadeUp(0)} style={{ marginBottom: "24px" }}>
          <Image src="/logo.png" alt="Zalt" width={74} height={28} style={{ height: "24px", width: "auto" }} />
        </motion.div>

        <motion.div {...fadeUp(0.08)} style={{ padding: "0 20px" }}>
          <h1 style={{ margin: 0, fontSize: "clamp(56px, 10vw, 120px)", fontWeight: 600, color: "#0a0a0a", lineHeight: 1.0, ...SANS }}>
            KNHS
          </h1>
          <h1 style={{ margin: "0 0 28px", fontSize: "clamp(54px, 10vw, 118px)", fontWeight: 700, color: ORANGE, lineHeight: 1.0, ...SANS }}>
            Oefenen
          </h1>
        </motion.div>

        <motion.p {...fadeUp(0.16)} style={{
          maxWidth: "500px", fontSize: isMobile ? "16px" : "20px", lineHeight: 1.6,
          color: "#515d63", margin: "0 0 52px", fontWeight: 400, padding: "0 20px", ...SANS,
        }}>
          Een nieuwe manier om je voor te bereiden op de wedstrijd.
        </motion.p>

        {/* Hero image — padding shrinks on scroll (desktop only) */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1], delay: 0.24 }}
          style={{
            width: "100%",
            paddingLeft: isMobile ? 20 : heroPadX,
            paddingRight: isMobile ? 20 : heroPadX,
            boxSizing: "border-box",
          }}
        >
          <div style={{ borderRadius: isMobile ? "16px" : "20px", overflow: "hidden" }}>
            <motion.div style={{ scale: isMobile ? 1 : imageScale, transformOrigin: "center top" }}>
              <Image
                src="/screens/hero.png"
                alt="KNHS Oefenen hero"
                width={1400}
                height={900}
                priority
                style={{ width: "100%", height: "auto", display: "block" }}
              />
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Intro paragraph */}
      <section style={{ background: "#ffffff", padding: SECTION_PAD }}>
        <motion.p {...fadeUp(0)} style={{
          maxWidth: "900px", margin: "0 auto",
          fontSize: isMobile ? "20px" : "28px", lineHeight: 1.7,
          color: "#515d63", textAlign: "center", fontWeight: 400, ...SANS,
        }}>
          Ruiters bereiden zich op dit moment vooral voor met een proefblad in de hand. Letters uit het hoofd leren, figuren visualiseren, en hopen dat het op het moment van de wedstrijd vanzelf gaat.
          <br /><br />
          Dat kan beter. De feature Oefenen bestaat uit drie onderdelen die elk een ander leermoment ondersteunen. Visualiseren, controleren, en zelf uitwerken.
        </motion.p>
      </section>

      <SectionDivider />

      {/* Meetekenen */}
      <MultiScreenScrollSection
        title="Meetekenen"
        description="De ruiter kiest een proef en speelt de audio af. Terwijl de stem voorleest, verschijnt de route automatisch op de baan. Zo koppel je woorden direct aan beweging."
        screens={[
          { chip: "Proef 1A",       image: "/screens/proef-1a.png" },
          { chip: "Proef 38",       image: "/screens/proef-38.png" },
          { chip: "Audio snelheid", image: "/screens/audio-snelheid.png" },
        ]}
      />

      <SectionDivider />

      {/* Overhoren */}
      <MultiScreenScrollSection
        title="Overhoren"
        description="De ruiter krijgt onderdelen van de proef te zien en kiest bij welke letter, of tussen welke letters, het onderdeel hoort. Direct visuele feedback met goed en fout. Aan het einde een resultaatscherm."
        screens={[
          { chip: "Vraag 1",        image: "/screens/vraag-1.png" },
          { chip: "Vraag 1 goed",   image: "/screens/vraag-1-goed.png" },
          { chip: "Vraag 2",        image: "/screens/vraag-2.png" },
          { chip: "Vraag 2 fout",   image: "/screens/vraag-2-fout.png" },
          { chip: "Resultaat oké",  image: "/screens/resultaat-oke.png" },
          { chip: "Resultaat top",  image: "/screens/resultaat-top.png" },
        ]}
        flip
      />

      <SectionDivider />

      {/* Whiteboard */}
      <MultiScreenScrollSection
        title="Whiteboard"
        description="De ruiter krijgt een lege dressuurbaan. Hij of zij kan zelf figuren tekenen, kleuren wisselen, en eigen routes uitwerken. Handig om patronen te onthouden, varianten te verkennen, of een proef voor te bereiden zonder audio."
        screens={[
          { chip: "Lege baan",          image: "/screens/lege-baan.png" },
          { chip: "Eerste lijn",        image: "/screens/eerste-lijn.png" },
          { chip: "Kleur kiezen",       image: "/screens/kleur-kiezen.png" },
          { chip: "Wisselen van kleur", image: "/screens/wisselen-van-kleur.png" },
        ]}
      />

      {/* Closing paragraph */}
      <section style={{ background: "#ffffff", padding: SECTION_PAD }}>
        <motion.p {...fadeUp(0)} style={{
          maxWidth: "900px", margin: "0 auto",
          fontSize: isMobile ? "20px" : "28px", lineHeight: 1.7,
          color: "#515d63", textAlign: "center", fontWeight: 400, ...SANS,
        }}>
          Drie tools, één doel. Ruiters beter voorbereid de ring in laten gaan. Meetekenen voor het beeld, Overhoren voor de zekerheid, Whiteboard voor de eigen creativiteit. Samen vormen ze de feature Oefenen binnen de KNHS app.
        </motion.p>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: "1px solid #EBEBEB",
        padding: "48px clamp(24px, 8vw, 120px)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: "16px",
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ fontSize: "15px", fontWeight: 700, color: "#0a0a0a", ...SANS }}>KNHS Oefenen</span>
          <span style={{ fontSize: "13px", color: "#ABABAB" }}>Design concept</span>
        </div>
        <span style={{ fontSize: "12px", color: "#ABABAB" }}>© 2026 Zalt</span>
      </footer>

      {/* Back to top */}
      <motion.button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: "fixed", bottom: "24px", right: "24px", zIndex: 200,
          width: "48px", height: "48px", borderRadius: "50%",
          background: ORANGE, border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 20px rgba(232,123,0,0.35)",
        }}
        aria-label="Terug naar boven"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </motion.button>
    </main>
  );
}
