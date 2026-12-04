"use client";

import { useRouter } from "next/navigation";

const games = [
  { id: "gta6", label: "GTA 6", href: "/" },
  { id: "rdr2", label: "Red Dead Redemption 2", href: "/rdr2" },
  { id: "cyberpunk", label: "Cyberpunk 2077", href: "/cyberpunk" },
  { id: "gtav-legacy", label: "GTA V Legacy Edition", href: "/gtav-legacy" },
] as const;

type GameSwitcherProps = {
  current: (typeof games)[number]["id"];
};

export function GameSwitcher({ current }: GameSwitcherProps) {
  const router = useRouter();

  return (
    <label className="game-switcher">
      <span>GAME</span>
      <select
        aria-label="Switch game estimator"
        value={current}
        onChange={(event) => {
          const selected = games.find((game) => game.id === event.target.value);
          if (selected) router.push(selected.href);
        }}
      >
        {games.map((game) => <option value={game.id} key={game.id}>{game.label}</option>)}
      </select>
    </label>
  );
}
