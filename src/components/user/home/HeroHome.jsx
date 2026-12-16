import React, { useEffect, useRef, useState } from 'react';

const features = [
  'Marketing & Growth',
  'Sales & CRM',
  'Operation & Productivity',
  'Finance & Accounting',
  'Human Resource Information System',
  'Business Intelligence & AI',
  'Custom & Enterprise',
];

const LONGEST_FEATURE = features.reduce((longest, item) =>
  item.length > longest.length ? item : longest
);

function RotatingFeatureBadge() {
  const containerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (event) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) setIsFading(false);
    };

    mediaQuery.addEventListener('change', handleMotionChange);
    return () => mediaQuery.removeEventListener('change', handleMotionChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const handleVisibilityChange = () => {
      const visible = document.visibilityState !== 'hidden';
      setIsTabVisible(visible);
      if (!visible) setIsFading(false);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInViewport(entry.isIntersecting);
        if (!entry.isIntersecting) setIsFading(false);
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isInViewport || !isTabVisible) {
      return undefined;
    }

    let idleId = null;
    let startTimeoutId = null;
    let intervalId = null;
    let fadeTimeoutId = null;
    let isCancelled = false;

    const startRotation = () => {
      if (isCancelled) return;
      intervalId = window.setInterval(() => {
        setIsFading(true);
        fadeTimeoutId = window.setTimeout(() => {
          setCurrentIndex((prevIndex) => (prevIndex + 1) % features.length);
          setIsFading(false);
        }, 150);
      }, 2500);
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(startRotation, { timeout: 2500 });
    } else {
      startTimeoutId = window.setTimeout(startRotation, 2500);
    }

    return () => {
      isCancelled = true;
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (startTimeoutId !== null) {
        window.clearTimeout(startTimeoutId);
      }
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
      if (fadeTimeoutId !== null) {
        window.clearTimeout(fadeTimeoutId);
      }
    };
  }, [prefersReducedMotion, isInViewport, isTabVisible]);

  return (
    <span
      ref={containerRef}
      className="relative grid w-full sm:w-fit max-w-full min-h-[3.5rem] sm:min-h-[4.25rem] items-center rounded-xl border-2 border-[var(--text-charcoal)] bg-[var(--accent-teal)] px-4 py-2.5 sm:px-6 sm:py-3 shadow-[5px_5px_0px_var(--text-charcoal)]"
    >
      {/* Penjaga dimensi statis agar lebar & tinggi kotak tidak bergeser saat teks berganti */}
      <span
        aria-hidden="true"
        className="col-start-1 row-start-1 block text-xl sm:text-2xl lg:text-3xl font-bold tracking-wide invisible pointer-events-none select-none"
        style={{ fontFamily: 'var(--font-h)' }}
      >
        {LONGEST_FEATURE}
      </span>
      <span
        className={`col-start-1 row-start-1 block text-xl sm:text-2xl lg:text-3xl font-bold text-[var(--bg-cream)] tracking-wide transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
          isFading && !prefersReducedMotion ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
        }`}
        style={{ fontFamily: 'var(--font-h)' }}
      >
        {features[currentIndex]}
      </span>
    </span>
  );
}

function HomeHero() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    alert(`Terima kasih! Penawaran spesial akan dikirim ke: ${email}`);
    setEmail('');
  };

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden bg-[var(--bg-cream)] text-[var(--text-charcoal)] flex items-center py-12 px-4 sm:px-8 lg:px-16"
      style={{ fontFamily: 'var(--font-body)' }}
    >
      {/* Dekorasi Grid Latar Belakang Retro */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(var(--text-charcoal) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        
        {/* KOLOM KIRI: Konten Teks & Form (7 Kolom di Desktop) */}
        <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
          
          {/* Badge Retro */}
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--text-charcoal)] bg-[var(--accent-mustard)] px-4 py-1 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[3px_3px_0px_var(--text-charcoal)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-rust)] animate-pulse motion-reduce:animate-none" />
            All-In-One Retro Suite v2.0
          </div>

          {/* Heading Utama */}
          <h1 className="w-full space-y-3">
            <span
              className="block text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight"
              style={{ fontFamily: 'var(--font-h)' }}
            >
              Your Platform for{' '}
            </span>

            {/* Kotak Rotasi Fitur Dinamis */}
            <RotatingFeatureBadge />
          </h1>

          {/* Subheading Penawaran */}
          <h2 className="text-lg sm:text-xl font-medium text-[var(--text-charcoal)]/90 max-w-xl pt-2">
            Get special offering for your company. Increase your efficient company with modern technology.
          </h2>

          {/* Form Email & CTA */}
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg flex flex-col sm:flex-row gap-3 pt-1"
          >
            <input
              type="email"
              required
              aria-label="Work email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your work email..."
              className="w-full flex-1 rounded-lg border-2 border-[var(--text-charcoal)] bg-white px-4 py-3.5 text-sm sm:text-base font-medium text-[var(--text-charcoal)] placeholder:text-[var(--text-charcoal)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)] shadow-[4px_4px_0px_var(--text-charcoal)]"
            />
            <button
              type="submit"
              className="w-full sm:w-auto whitespace-nowrap rounded-lg border-2 border-[var(--text-charcoal)] bg-[var(--accent-orange)] px-6 py-3.5 text-sm sm:text-base font-bold uppercase tracking-wider text-white shadow-[4px_4px_0px_var(--text-charcoal)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_var(--text-charcoal)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-[transform,box-shadow] duration-150 cursor-pointer"
            >
              Click Here
            </button>
          </form>

          {/* Trust Badges (Free Forever & No Credit Card) */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 text-sm font-semibold">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[var(--text-charcoal)] bg-[var(--accent-teal)] text-xs text-white">
                ✓
              </span>
              <span>Free forever</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[var(--text-charcoal)] bg-[var(--accent-mustard)] text-xs text-[var(--text-charcoal)]">
                ✓
              </span>
              <span>No credit card</span>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: Ilustrasi Astronot & Robot Retro (5 Kolom di Desktop) */}
        <div className="lg:col-span-5 relative flex items-center justify-center mt-6 lg:mt-0">
          {/* Bingkai Kartu Retro Utama */}
          <div className="relative w-full max-w-md rounded-2xl border-4 border-[var(--text-charcoal)] bg-[var(--accent-mustard)] p-4 sm:p-6 shadow-[10px_10px_0px_var(--text-charcoal)]">
            
            {/* Header Window Ala OS Retro */}
            <div className="flex items-center justify-between border-b-2 border-[var(--text-charcoal)] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full border border-[var(--text-charcoal)] bg-[var(--accent-rust)]" />
                <span className="h-3.5 w-3.5 rounded-full border border-[var(--text-charcoal)] bg-[var(--bg-cream)]" />
                <span className="h-3.5 w-3.5 rounded-full border border-[var(--text-charcoal)] bg-[var(--accent-teal)]" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest">
                SPACE_OPS.EXE
              </span>
            </div>

            {/* Area Kanvas Ilustrasi Astronot & Robot */}
            <div className="relative h-72 sm:h-80 w-full rounded-xl border-2 border-[var(--text-charcoal)] bg-[var(--text-charcoal)] overflow-hidden flex items-center justify-center p-4">
              
              {/* Bintang & Planet Retro Latar */}
              <div className="absolute top-4 left-6 h-8 w-8 rounded-full bg-[var(--accent-orange)] opacity-90" />
              <div className="absolute bottom-6 right-8 h-12 w-12 rounded-full border-2 border-dashed border-[var(--accent-teal)] opacity-60" />
              <span className="absolute top-8 right-12 text-[var(--bg-cream)] text-lg">✦</span>
              <span className="absolute bottom-12 left-10 text-[var(--accent-mustard)] text-sm">✦</span>

              {/* ILUSTRASI ASTRONOT (SVG Custom Retro) */}
              <div className="relative z-10 -mr-4 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                <svg
                  className="w-36 h-36 sm:w-44 sm:h-44"
                  viewBox="0 0 200 200"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  {/* Bayangan Vektor Langsung (menghindari filter: drop-shadow) */}
                  <g opacity="0.4" transform="translate(5, 5)" aria-hidden="true">
                    <rect x="45" y="95" width="110" height="65" rx="14" fill="#000000" stroke="#000000" strokeWidth="4" />
                    <rect x="55" y="105" width="90" height="75" rx="20" fill="#000000" stroke="#000000" strokeWidth="4" />
                    <circle cx="100" cy="70" r="48" fill="#000000" stroke="#000000" strokeWidth="4" />
                    <line x1="100" y1="22" x2="100" y2="8" stroke="#000000" strokeWidth="4" />
                    <circle cx="100" cy="8" r="5" fill="#000000" />
                  </g>
                  {/* Ransel Jetpack */}
                  <rect x="45" y="95" width="110" height="65" rx="14" fill="#A63D2F" stroke="#EFE8DD" strokeWidth="4" />
                  {/* Badan Astronot */}
                  <rect x="55" y="105" width="90" height="75" rx="20" fill="#EFE8DD" stroke="#303841" strokeWidth="4" />
                  {/* Panel Dada */}
                  <rect x="78" y="122" width="44" height="28" rx="6" fill="#76ABAE" stroke="#303841" strokeWidth="3" />
                  <circle cx="88" cy="136" r="4" fill="#FF5722" />
                  <circle cx="100" cy="136" r="4" fill="#E5A93B" />
                  {/* Helm Astronot */}
                  <circle cx="100" cy="70" r="48" fill="#EFE8DD" stroke="#303841" strokeWidth="4" />
                  {/* Visor Kaca Helm */}
                  <rect x="66" y="46" width="68" height="44" rx="20" fill="#303841" stroke="#FF5722" strokeWidth="3" />
                  {/* Pantulan Cahaya Visor */}
                  <path d="M76 56C82 52 92 52 98 54" stroke="#76ABAE" strokeWidth="4" strokeLinecap="round" />
                  {/* Antena Helm */}
                  <line x1="100" y1="22" x2="100" y2="8" stroke="#EFE8DD" strokeWidth="4" />
                  <circle cx="100" cy="8" r="5" fill="#FF5722" />
                </svg>
              </div>

              {/* ILUSTRASI ROBOT PENDAMPING (SVG Custom Retro) */}
              <div className="relative z-20 -ml-4 mt-10 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <svg
                  className="w-28 h-28 sm:w-32 sm:h-32"
                  viewBox="0 0 160 160"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  {/* Bayangan Vektor Langsung (menghindari filter: drop-shadow) */}
                  <g opacity="0.5" transform="translate(5, 5)" aria-hidden="true">
                    <line x1="80" y1="28" x2="80" y2="12" stroke="#000000" strokeWidth="4" />
                    <circle cx="80" cy="10" r="6" fill="#000000" />
                    <rect x="38" y="28" width="84" height="58" rx="12" fill="#000000" stroke="#000000" strokeWidth="4" />
                    <rect x="46" y="92" width="68" height="52" rx="10" fill="#000000" stroke="#000000" strokeWidth="4" />
                  </g>
                  {/* Antena Robot */}
                  <line x1="80" y1="28" x2="80" y2="12" stroke="#E5A93B" strokeWidth="4" />
                  <circle cx="80" cy="10" r="6" fill="#FF5722" />
                  {/* Kepala Kotak Retro */}
                  <rect x="38" y="28" width="84" height="58" rx="12" fill="#76ABAE" stroke="#EFE8DD" strokeWidth="4" />
                  {/* Mata Robot */}
                  <circle cx="62" cy="54" r="10" fill="#EFE8DD" stroke="#303841" strokeWidth="3" />
                  <circle cx="62" cy="54" r="4" fill="#FF5722" />
                  <circle cx="98" cy="54" r="10" fill="#EFE8DD" stroke="#303841" strokeWidth="3" />
                  <circle cx="98" cy="54" r="4" fill="#FF5722" />
                  {/* Mulut Speaker */}
                  <rect x="60" y="70" width="40" height="8" rx="4" fill="#303841" />
                  {/* Badan Robot */}
                  <rect x="46" y="92" width="68" height="52" rx="10" fill="#E5A93B" stroke="#EFE8DD" strokeWidth="4" />
                  {/* Layar Perut Robot */}
                  <rect x="60" y="104" width="40" height="24" rx="4" fill="#303841" />
                  <path d="M66 116L74 112L82 120L94 110" stroke="#76ABAE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

            </div>

            {/* Footer Status di Bawah Ilustrasi */}
            <div className="mt-4 flex items-center justify-between rounded-lg border-2 border-[var(--text-charcoal)] bg-[var(--bg-cream)] px-3 py-2 text-xs font-bold">
              <span>🤖 AI CO-PILOT: READY</span>
              <span className="text-[var(--accent-rust)]">● ONLINE</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default HomeHero;