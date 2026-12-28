// Ikon original, bukan logo resmi game.
const paths: Record<string, string> = {
  mlbb: "M14 3h7v7L10 21l-3-3 11-11M5 13l6 6M3 21l4-4",
  hok: "M3 8l4.5 4L12 4l4.5 8L21 8l-2 11H5L3 8zM5 22h14",
  ff: "M12 2c1 5 7 7 7 13a7 7 0 01-14 0c0-3 2-5 3-6 0 3 1 4 2 4 2-3 0-7 2-11zM12 22c-4-2-2-5 0-7 2 2 4 5 0 7z",
  pubg: "M2 11a10 9 0 0120 0c-3-2-5-2-7 0-2-2-4-2-6 0-2-2-4-2-7 0zM2 11l10 9 10-9M9 11l3 9 3-9M10 20h4v3h-4z",
  genshin: "M12 2l6 8-6 12-6-12 6-8zM6 10h12M12 2l-2 8 2 12 2-12-2-8z",
  hsr: "M12 2l2.5 7.5L22 12l-7.5 2.500L12 22l-2.500-7.500L2 12l7.500-2.500L12 2zM19 3v4M17 5h4",
  roblox: "M12 2l9 5v10l-9 5-9-5V7l9-5zM3 7l9 5 9-5M12 12v10",
  steam: "M7 7h10a5 5 0 015 5l-1 6c-1 3-4 1-6-2H9c-2 3-5 5-6 2l-1-6a5 5 0 015-5zM7 10v4M5 12h4M16 11h.1M18 13h.1",
};

export default function GameIcon({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[id]} />
    </svg>
  );
}
