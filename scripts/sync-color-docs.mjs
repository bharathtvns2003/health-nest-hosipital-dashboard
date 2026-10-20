// Writes each module's resolved value into the hover docs of every $color-*
// in styles/abstracts/_variables.scss, so hovering a color in the editor shows
// what it is in every module.
// Usage: npm run styles:docs          (rewrite the docs)
//        npm run styles:docs -- --check  (exit 1 if they are out of date)
// Values come from compiling styles/themes with Sass, so derived colors
// (-hover, -soft, ...) match exactly what the app ships.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as sass from "sass";

const stylesDir = path.join(process.cwd(), "styles");
const variablesFile = path.join(stylesDir, "abstracts", "_variables.scss");
const HEADING = "/// Value per module:";
const check = process.argv.includes("--check");

// ---- Resolve every theme -----------------------------------------------------

const { css } = sass.compileString('@use "themes";', { loadPaths: [stylesDir] });

/** selector -> { key -> value } */
const blocks = {};
for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
  const vars = {};
  for (const [, key, value] of body.matchAll(/--color-([\w-]+):\s*([^;]+);/g)) {
    vars[key] = value.trim();
  }
  blocks[selector.trim()] = vars;
}

const defaults = blocks[":root"];
const modules = readdirSync(path.join(stylesDir, "themes"))
  .filter((file) => file.startsWith("_") && file !== "_index.scss")
  .map((file) => file.slice(1, -".scss".length))
  .sort();

/** module -> keys its theme file sets explicitly (comments stripped) */
const explicitKeys = Object.fromEntries(
  modules.map((moduleId) => {
    const file = readFileSync(path.join(stylesDir, "themes", `_${moduleId}.scss`), "utf8");
    const code = file.replace(/\/\/.*$/gm, "");
    return [moduleId, new Set([...code.matchAll(/"([\w-]+)"\s*:/g)].map(([, key]) => key))];
  }),
);

function docLines(key) {
  const lines = [HEADING, `/// - default: \`${defaults[key]}\``];
  for (const moduleId of modules) {
    const override = blocks[`[data-module=${moduleId}]`]?.[key];
    lines.push(
      override && override !== defaults[key]
        ? `/// - ${moduleId}: \`${override}\` (${
            explicitKeys[moduleId].has(key) ? `set in themes/_${moduleId}.scss` : `derived from ${moduleId} theme`
          })`
        : `/// - ${moduleId}: same as default`,
    );
  }
  return lines;
}

// ---- Rewrite the docs above each $color-* ----------------------------------

const source = readFileSync(variablesFile, "utf8");
const input = source.split("\n");
const output = [];

for (const line of input) {
  const match = line.match(/^\$color-([\w-]+): var\(--color-/);
  if (match && defaults[match[1]]) {
    // Drop the previously generated block, keep the hand-written description.
    const start = output.lastIndexOf(HEADING);
    if (start !== -1 && output.slice(start).every((l) => l.startsWith("///"))) {
      output.length = start;
    }
    output.push(...docLines(match[1]));
  }
  output.push(line);
}

const result = output.join("\n");
if (check) {
  if (result !== source) {
    console.error("Color docs are out of date. Run: npm run styles:docs");
    process.exit(1);
  }
  console.log("Color docs are up to date.");
} else if (result !== source) {
  writeFileSync(variablesFile, result);
  console.log(`[styles:docs] updated ${path.relative(process.cwd(), variablesFile)}`);
}
