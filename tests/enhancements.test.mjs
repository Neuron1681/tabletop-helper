// Validates enhancement<->detachment/faction availability using the actual
// isEnhancementAvailable implementation from src/types.ts and the bundled data.
// Run with: npm test
import { build } from "esbuild";
import { readFileSync } from "fs";

const bundled = await build({
  entryPoints: ["src/types.ts"],
  bundle: true,
  format: "esm",
  write: false,
});
const mod = await import(
  "data:text/javascript;base64," + Buffer.from(bundled.outputFiles[0].text).toString("base64")
);
const { isEnhancementAvailable, isEnhancement } = mod;
const data = JSON.parse(readFileSync("src/data/data.json", "utf8"));
const enh = data.filter(isEnhancement);
const names = (faction, dets) =>
  enh.filter((it) => isEnhancementAvailable(it, faction, dets)).map((it) => it.id).sort();

let failures = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  if (!ok) {
    failures++;
    console.log("   expected:", expected);
    console.log("   actual:  ", actual);
  }
}

const librarius = ["celerity", "fusillade", "obfuscation", "prescience"];
const ironstorm = ["adept-of-the-omnissiah", "master-of-machine-war", "target-augury-web", "the-flesh-is-weak"];
const avernii = ["iron-laurel", "medusan-roar", "spiritus-ferrum", "steel-font"];
const fulguris = ["bellicose-weapon-spirits", "raptorial-cogitator-core"];
const allAA = [...librarius, ...ironstorm, ...avernii, ...fulguris].sort();
const moritoi = ["interred-expertise", "auramite-sarcophagus"];
const tharanatoi = ["mnemo-locked-shrine-cipher", "efficient-aggression"];
const lions = ["superior-creation", "praesidius", "fierce-conqueror", "admonimortis"];
const allCustodes = [...moritoi, ...tharanatoi, ...lions].sort();
const everything = [...allAA, ...allCustodes].sort();

// 1. No detachment selected -> all faction-valid enhancements visible (browse mode)
check("faction AA, no detachment -> all AA enhancements", names("Adeptus Astartes", []), allAA);
check("no faction, no detachment -> everything", names("", []), everything);
check("dets=[Fulguris Task Force] -> only Fulguris", names("Adeptus Astartes", ["Fulguris Task Force"]), [...fulguris].sort());
check("dets=[Might of the Moritoi] -> only Moritoi", names("Adeptus Custodes", ["Might of the Moritoi"]), [...moritoi].sort());
check("dets=[Tharanatoi Hammerblow] -> only Tharanatoi", names("Adeptus Custodes", ["Tharanatoi Hammerblow"]), [...tharanatoi].sort());
check("dets=[Lions of the Emperor] -> only Lions", names("Adeptus Custodes", ["Lions of the Emperor"]), [...lions].sort());

// 2. Detachment selected -> only that detachment's enhancements
check("dets=[Librarius Conclave] -> only Librarius", names("Adeptus Astartes", ["Librarius Conclave"]), [...librarius].sort());
check("dets=[Ironstorm Spearhead] -> only Ironstorm", names("Adeptus Astartes", ["Ironstorm Spearhead"]), [...ironstorm].sort());

// 3. Faction changed -> incompatible enhancements hidden (only Custodes enhancements remain)
check("faction Custodes -> only Custodes enhancements (no AA)", names("Adeptus Custodes", []), allCustodes);

// 4. Multiple detachments -> union of their enhancements
check(
  "dets=[Librarius, Avernii] -> both sets",
  names("Adeptus Astartes", ["Librarius Conclave", "Hammer of Avernii"]),
  [...librarius, ...avernii].sort()
);

// Detachment change invalidates: an enhancement of a deselected detachment is unavailable
const fusillade = enh.find((e) => e.id === "fusillade");
check(
  "fusillade unavailable once only Ironstorm is selected",
  [isEnhancementAvailable(fusillade, "Adeptus Astartes", ["Ironstorm Spearhead"])],
  [false]
);

if (failures > 0) {
  console.error(`\n${failures} test(s) failed`);
  process.exit(1);
}
console.log("\nAll enhancement availability tests passed.");

// ---------- Stratagem selection + ordering ----------
const { matchesSelection, displayRank, itemPhases } = mod;
const strats = data.filter((d) => d.section === "Stratagems");
const visibleStrats = (faction, dets) =>
  strats.filter((it) => matchesSelection(it, faction, dets)).map((it) => it.id).sort();

const coreStrats = strats.filter((s) => s.detachment === "Core").map((s) => s.id);
const libStrats = strats.filter((s) => s.detachment === "Librarius Conclave").map((s) => s.id);
const ironStrats = strats.filter((s) => s.detachment === "Ironstorm Spearhead").map((s) => s.id);
const avStrats = strats.filter((s) => s.detachment === "Hammer of Avernii").map((s) => s.id);
const fulgStrats = strats.filter((s) => s.detachment === "Fulguris Task Force").map((s) => s.id);
const moritoiStrats = strats.filter((s) => s.detachment === "Might of the Moritoi").map((s) => s.id);
const tharStrats = strats.filter((s) => s.detachment === "Tharanatoi Hammerblow").map((s) => s.id);
const lionsStrats = strats.filter((s) => s.detachment === "Lions of the Emperor").map((s) => s.id);

// No detachment selected -> all faction-valid detachment stratagems + core
check(
  "strats: AA faction, no dets -> all AA detachment strats + core",
  visibleStrats("Adeptus Astartes", []),
  [...coreStrats, ...libStrats, ...ironStrats, ...avStrats, ...fulgStrats].sort()
);
// Detachment selected -> only its strats + core (never unselected detachments)
check(
  "strats: dets=[Librarius] -> Librarius + core only",
  visibleStrats("Adeptus Astartes", ["Librarius Conclave"]),
  [...coreStrats, ...libStrats].sort()
);
// Multiple detachments -> union + core
check(
  "strats: dets=[Ironstorm, Avernii] -> both + core",
  visibleStrats("Adeptus Astartes", ["Ironstorm Spearhead", "Hammer of Avernii"]),
  [...coreStrats, ...ironStrats, ...avStrats].sort()
);
// Faction changed -> other faction's (AA) stratagems hidden; Custodes detachment strats + core survive
check(
  "strats: Custodes faction -> Custodes detachment strats + core, no AA strats",
  visibleStrats("Adeptus Custodes", []),
  [...coreStrats, ...moritoiStrats, ...tharStrats, ...lionsStrats].sort()
);
// Custodes detachment selected -> only its strats + core (never the other Custodes detachment or AA)
check(
  "strats: dets=[Might of the Moritoi] -> Moritoi + core only",
  visibleStrats("Adeptus Custodes", ["Might of the Moritoi"]),
  [...coreStrats, ...moritoiStrats].sort()
);
check(
  "strats: dets=[Lions of the Emperor] -> Lions + core only (not Tharanatoi's duplicate-named Unleash the Lions)",
  visibleStrats("Adeptus Custodes", ["Lions of the Emperor"]),
  [...coreStrats, ...lionsStrats].sort()
);

// Ordering: detachment-specific before core/common in every phase group,
// including "Any Phase" — replicate the app's group sort.
function groupOrderOk(faction, dets, phaseKey) {
  const visible = data.filter(
    (it) => matchesSelection(it, faction, dets) && itemPhases(it).includes(phaseKey)
  );
  visible.sort((a, b) => displayRank(a) - displayRank(b));
  const ranks = visible.map(displayRank);
  return ranks.every((r, i) => i === 0 || r >= ranks[i - 1]) &&
    new Set(ranks).size > 1; // group actually mixes detachment + core items
}
check(
  "ordering: Fight Phase group mixes det-first then core (Ironstorm)",
  [groupOrderOk("Adeptus Astartes", ["Ironstorm Spearhead"], "Fight Phase")],
  [true]
);
check(
  "ordering: 'Any Phase' group det-first then core (Ironstorm)",
  [groupOrderOk("Adeptus Astartes", ["Ironstorm Spearhead"], "Any Phase")],
  [true]
);
check(
  "rank: Ancient Fury (detachment) before Command Re-roll (core)",
  [displayRank(data.find((d) => d.id === "ancient-fury")), displayRank(data.find((d) => d.id === "command-re-roll"))],
  [0, 1]
);

if (failures > 0) {
  console.error(`\n${failures} stratagem test(s) failed`);
  process.exit(1);
}
console.log("All stratagem selection/ordering tests passed.");

// ---------- Text override (overloadedText) ----------
const { displayText } = mod;
const src = data.find((d) => d.id === "oath-of-moment");
const originalNotes = src.notes;

// Replicate the app's overlay merge (App.tsx allItems)
const applyOverride = (raw, overrides) =>
  overrides[raw.id] !== undefined ? { ...raw, overloadedText: overrides[raw.id] } : raw;

// edit opens with current displayed text (no override yet -> original notes)
check("override: editor prefill equals original notes", [displayText(applyOverride(src, {}))], [originalNotes]);

// save creates overloadedText; display prefers it
let ov = { "oath-of-moment": "My shorthand oath note" };
let merged = applyOverride(src, ov);
check("override: display prefers overloadedText", [displayText(merged)], ["My shorthand oath note"]);
check("override: overloadedText stored separately", [merged.overloadedText], ["My shorthand oath note"]);

// save again updates it
ov = { "oath-of-moment": "v2 note" };
check("override: save updates value", [displayText(applyOverride(src, ov))], ["v2 note"]);

// reset removes overloadedText -> falls back to original immediately
ov = {};
merged = applyOverride(src, ov);
check("override: reset restores original text", [displayText(merged)], [originalNotes]);
check("override: no overloadedText after reset", [merged.overloadedText], [undefined]);

// original source object is never mutated by the overlay
applyOverride(src, { "oath-of-moment": "should not leak" });
check("override: source notes never mutated", [src.notes, src.overloadedText], [originalNotes, undefined]);

if (failures > 0) {
  console.error(`\n${failures} override test(s) failed`);
  process.exit(1);
}
console.log("All text override tests passed.");
