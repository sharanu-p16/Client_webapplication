import { useEffect, useState } from "react";

const SCRAMBLE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Lightweight 260ms character-decode shimmer triggered on parent hover/focus.
 */
export default function ScrambleText({ text = "", active = false, className = "" }) {
  const target = String(text);
  const [scrambled, setScrambled] = useState(target);

  useEffect(() => {
    if (!active || !target) return undefined;

    const start = performance.now();
    const duration = 260;

    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const progress = Math.min(1, elapsed / duration);
      const revealedCount = Math.floor(progress * target.length);

      if (progress >= 1) {
        setScrambled(target);
        window.clearInterval(intervalId);
        return;
      }

      const nextText = target
        .split("")
        .map((char, idx) => {
          if (idx < revealedCount || !/[a-zA-Z0-9]/.test(char)) {
            return char;
          }
          const randIdx = Math.floor(Math.random() * SCRAMBLE_ALPHABET.length);
          return SCRAMBLE_ALPHABET[randIdx];
        })
        .join("");

      setScrambled(nextText);
    }, 24);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [active, target]);

  return <span className={className}>{active ? scrambled : target}</span>;
}
