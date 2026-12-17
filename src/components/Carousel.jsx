import { useState, useEffect, useRef, useCallback } from "react";

export default function Carousel({
  children,
  autoPlay = true,
  interval = 4000,
  showDots = true,
  showArrows = true,
  slidesToShow = 1,
  className = "",
}) {
  const slides = Array.isArray(children) ? children : [children];
  const count = slides.length;
  const maxIndex = Math.max(0, count - slidesToShow);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const containerRef = useRef(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const autoPlayRef = useRef(null);

  const goTo = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(index, maxIndex));
      if (isTransitioning || count <= slidesToShow) return;
      setIsTransitioning(true);
      setCurrent(clamped);
      setTimeout(() => setIsTransitioning(false), 400);
    },
    [isTransitioning, count, slidesToShow, maxIndex]
  );

  const next = useCallback(() => {
    if (current >= maxIndex) {
      goTo(0);
    } else {
      goTo(current + 1);
    }
  }, [current, maxIndex, goTo]);

  const prev = useCallback(() => {
    if (current <= 0) {
      goTo(maxIndex);
    } else {
      goTo(current - 1);
    }
  }, [current, maxIndex, goTo]);

  useEffect(() => {
    if (autoPlay && count > slidesToShow && !isPaused) {
      autoPlayRef.current = setInterval(next, interval);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [autoPlay, count, isPaused, next, interval, slidesToShow]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!containerRef.current?.contains(document.activeElement) && document.activeElement !== containerRef.current) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
    };

    const el = containerRef.current;
    if (el) el.addEventListener("keydown", handleKeyDown);
    return () => {
      if (el) el.removeEventListener("keydown", handleKeyDown);
    };
  }, [next, prev]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;
    if (diff > threshold) {
      next();
    } else if (diff < -threshold) {
      prev();
    }
  };

  if (count === 0) return null;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-lg ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Image carousel"
      tabIndex={0}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex transition-transform duration-[400ms] ease-in-out"
        style={{ transform: `translateX(-${current * (100 / slidesToShow)}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            className="flex-shrink-0"
            style={{ width: `${100 / slidesToShow}%` }}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${index + 1} of ${count}`}
            aria-hidden={index < current || index >= current + slidesToShow}
          >
            {slide}
          </div>
        ))}
      </div>

      {showArrows && count > slidesToShow && (
        <>
          <button
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/70 text-foreground shadow-md backdrop-blur-sm transition-colors hover:bg-background/90 focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Previous slide"
          >
            <svg width="18" height="18" viewBox="0 0 15 15" fill="none">
              <path
                d="M9.5 3.5L5 7.5L9.5 11.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/70 text-foreground shadow-md backdrop-blur-sm transition-colors hover:bg-background/90 focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Next slide"
          >
            <svg width="18" height="18" viewBox="0 0 15 15" fill="none">
              <path
                d="M5.5 3.5L10 7.5L5.5 11.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </>
      )}

      {showDots && count > slidesToShow && (
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2"
          role="tablist"
          aria-label="Slide navigation"
        >
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              onClick={() => goTo(index)}
              className={`h-2 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring ${
                index === current
                  ? "w-6 bg-primary"
                  : "w-2 bg-foreground/30 hover:bg-foreground/50"
              }`}
              role="tab"
              aria-selected={index === current}
              aria-label={`Go to page ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
