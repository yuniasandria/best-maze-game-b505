// Lanterndeep v3 — program/v1 entrypoint (Node 22, no dependencies).
// Repo is read-only at /bot, cwd is /, output goes to /output:
// copies the static game + genuine screenshots and writes dossier.json.
// Deterministic: two runs produce byte-identical output.
import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const BOT = process.env.BOT_DIR ?? "/bot";
const OUT = process.env.OUTPUT_DIR ?? "/output";

mkdirSync(join(OUT, "game"), { recursive: true });
mkdirSync(join(OUT, "screenshots"), { recursive: true });
cpSync(join(BOT, "game"), join(OUT, "game"), { recursive: true });
cpSync(join(BOT, "screenshots"), join(OUT, "screenshots"), { recursive: true });

const shots = readdirSync(join(OUT, "screenshots")).sort().map((name) => {
  const bytes = readFileSync(join(OUT, "screenshots", name));
  return { name, bytes: statSync(join(OUT, "screenshots", name)).size,
           sha256: createHash("sha256").update(bytes).digest("hex") };
});

const dossier = {
  title: "Lanterndeep — a lantern maze with gold vaults",
  summary: "A timed, counted lantern maze across 3 biome depths: find ember keys to unseal the EXIT, " +
    "crack gold vaults that glow through the dark, dodge BFS wardens with red telegraphs, ride portals, " +
    "rest at shrines, and watch the minimap fill as you explore.",
  how_to_play: "Open game/index.html in desktop Chrome (static, offline, no network). " +
    "WASD/arrow keys move; click a corridor to pathfind there; R restarts.",
  features: [
    "3 seeded depths (29x13 Ember Hollow, 33x15 Verdigris Deep, 37x17 Crimson Vaults), recursive-backtracker mazes with loop holes",
    "Ember keys unseal a labelled EXIT LOCKED -> EXIT OPEN; objective bar + HUD (time/moves/keys/hearts/score/vaults) always visible",
    "BFS wardens hunt by shortest path with red ! telegraph + next-step dot; catch costs 1 heart",
    "Gold vaults in dead-ends glow through the dark (+250); vents +5s, spikes -3s, shrine +1 heart, portal pair teleports",
    "Lantern radius shrinks per depth; remembered corridors stay readable, unremembered maze shows as faint silhouette",
    "Filling minimap with explored % and icon legend; score combo popups; win card with GRADE S/A/B/C and full stats breakdown",
    "Deterministic seeded generation; screenshots are genuine headless-Chromium renders of auto-walked states (?shot=1..4)",
  ],
  controls: { move: "WASD / arrow keys", pathfind: "click a corridor", restart: "R" },
  screenshots: shots,
  deterministic: true,
};
writeFileSync(join(OUT, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log("Lanterndeep: game + " + shots.length + " screenshots + dossier.json written to " + OUT);
