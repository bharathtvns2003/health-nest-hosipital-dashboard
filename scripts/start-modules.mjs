// Starts one production server per module group from a single build.
// Usage: npm run start:modules -- doctor:3001 nurse,frontdesk:3002
// Run `npm run build` first.
import { spawn } from "node:child_process";

const specs = process.argv.slice(2);
if (specs.length === 0) {
  console.error("Usage: npm run start:modules -- <modules>:<port> [...]");
  console.error("Example: npm run start:modules -- doctor:3001 nurse,frontdesk:3002");
  process.exit(1);
}

const children = specs.map((spec) => {
  const [modules, port] = spec.split(":");
  if (!modules || !/^\d+$/.test(port ?? "")) {
    console.error(`Invalid spec "${spec}". Expected <modules>:<port>.`);
    process.exit(1);
  }
  console.log(`[start-modules] ${modules} -> http://localhost:${port}`);
  return spawn("npx", ["next", "start", "-p", port], {
    stdio: "inherit",
    env: { ...process.env, ENABLED_MODULES: modules },
  });
});

const stopAll = () => children.forEach((child) => child.kill("SIGTERM"));
process.on("SIGINT", stopAll);
process.on("SIGTERM", stopAll);
children.forEach((child) =>
  child.on("exit", (code) => {
    if (code) {
      stopAll();
      process.exitCode = code;
    }
  }),
);
