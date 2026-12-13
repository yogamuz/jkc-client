import { useLayoutEffect, useRef } from "react";
import { serviceTabAccents } from "../../constants/serviceTabAccents";

const borderColors = [...Object.values(serviceTabAccents), serviceTabAccents.rank].join(", ");

const SlidingTabs = ({ tabs, active, onChange, label, colors, style, className }) => {
  const sectionNavRef = useRef(null);
  const sectionIndicatorRef = useRef(null);

  useLayoutEffect(() => {
    const nav = sectionNavRef.current;
    const indicator = sectionIndicatorRef.current;
    const activeButton = nav?.querySelector('[aria-pressed="true"]');
    if (!activeButton || !indicator) return;

    const positionIndicator = () => {
      indicator.style.transform = `translate(${activeButton.offsetLeft}px, ${activeButton.offsetTop}px)`;
      indicator.style.width = `${activeButton.offsetWidth}px`;
      indicator.style.height = `${activeButton.offsetHeight}px`;
    };
    positionIndicator();
    const observer = new ResizeObserver(positionIndicator);
    observer.observe(nav);
    observer.observe(activeButton);
    return () => observer.disconnect();
  }, [active]);

  return (
    <nav
      ref={sectionNavRef}
      aria-label={label}
      className={className}
      data-sliding-tabs
      style={{
        position: "relative",
        display: "flex",
        alignSelf: "flex-start",
        maxWidth: "100%",
        overflowX: "auto",
        background: `linear-gradient(${colors.panel}, ${colors.panel}) padding-box, conic-gradient(from var(--sliding-tabs-border-angle, 0deg), ${borderColors}) border-box`,
        border: "2px solid transparent",
        borderRadius: "999px",
        padding: "4px",
        ...style,
      }}
    >
      <style>{`
        @property --sliding-tabs-border-angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }
        @keyframes jc-sliding-tabs-border {
          to { --sliding-tabs-border-angle: 1turn; }
        }
        @media (prefers-reduced-motion: no-preference) {
          [data-sliding-tabs] { animation: jc-sliding-tabs-border 6s linear infinite; }
        }
        .rate-section-button:focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
        .rate-section-indicator { transition: transform 260ms ease, width 260ms ease, background-color 260ms ease; }
        @media (prefers-reduced-motion: reduce) {
          .rate-section-indicator { transition: none; }
        }
      `}</style>
      <span
        ref={sectionIndicatorRef}
        aria-hidden="true"
        className="rate-section-indicator"
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", background: colors.accent, borderRadius: "999px" }}
      />
      {tabs.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className="rate-section-button"
          aria-pressed={active === key}
          onClick={() => onChange?.(key)}
          style={{
            position: "relative",
            flexShrink: "var(--sliding-tab-shrink, 0)",
            background: "transparent",
            color: active === key ? "#000" : colors.text,
            border: 0,
            borderRadius: "999px",
            whiteSpace: "var(--sliding-tab-white-space, nowrap)",
            padding: "var(--sliding-tab-padding, 0.55rem 1rem)",
            fontFamily: "inherit",
            fontSize: "var(--sliding-tab-font-size, 0.75rem)",
            fontWeight: 900,
            cursor: "pointer",
          }}
        >
          {label}
        </button>
      ))}
    </nav>
  );
};

export default SlidingTabs;
