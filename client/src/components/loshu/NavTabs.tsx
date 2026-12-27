import { useEffect, useRef, useState } from 'react';

const TABS = [
  ['top', 'Grid'], ['numbers', 'Numbers'], ['name', 'Name'], ['patterns', 'Patterns'], ['year', 'Years'], ['check', 'Check a number'],
] as const;

/** Section tabs. The highlighted one follows the scroll position. */
export default function NavTabs() {
  const [active, setActive] = useState<string>('top');
  const nav = useRef<HTMLElement>(null);
  // While a click is scrolling the page, keep the chosen tab lit instead of flashing through the ones passed.
  const holdUntil = useRef(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      if (performance.now() < holdUntil.current) return;
      const line = window.innerHeight * 0.35;
      let now = 'top';
      for (const [id] of TABS) {
        const el = document.getElementById(id);
        if (el && id !== 'top' && el.getBoundingClientRect().top <= line) now = id;
      }
      setActive(now);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    const release = () => { holdUntil.current = 0; };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('touchmove', release, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', release);
      window.removeEventListener('touchmove', release);
    };
  }, []);

  // On a phone the row scrolls sideways: keep the active tab in view.
  useEffect(() => {
    const el = nav.current;
    const tab = el?.querySelector<HTMLElement>('[aria-current]');
    if (el && tab) el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2 });
  }, [active]);

  return (
    <nav ref={nav} className="ls-tabs" aria-label="Sections">
      {TABS.map(([id, label]) => (
        <a key={id} href={`#${id}`} className={`t-${id}`} aria-current={active === id ? 'location' : undefined}
          onClick={() => { holdUntil.current = performance.now() + 900; setActive(id); }}>{label}</a>
      ))}
    </nav>
  );
}
