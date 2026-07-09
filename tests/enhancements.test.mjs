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
const data = JSON.parse(readFileSync("src/data/sampleData.json", "utf8"));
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
const allAA = [...librarius, ...ironstorm, ...avernii].sort();

// 1. No detachment selected -> all faction-valid enhancements visible (browse mode)
check("faction AA, no detachment -> all 12 AA enhancements", names("Adeptus Astartes", []), allAA);
check("no faction, no detachment -> everything", names("", []), allAA);

// 2. Detachment selected -> only that detachment's enhancements
check("dets=[Librarius Conclave] -> only Librarius", names("Adeptus Astartes", ["Librarius Conclave"]), [...librarius].sort());
check("dets=[Ironstorm Spearhead] -> only Ironstorm", names("Adeptus Astartes", ["Ironstorm Spearhead"]), [...ironstorm].sort());

// 3. Faction changed -> incompatible enhancements hidden
check("faction Custodes -> no AA enhancements", names("Adeptus Custodes", []), []);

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
