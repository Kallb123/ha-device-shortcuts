import { readFileSync } from "node:fs";
import { build, context } from "esbuild";

const { name, version } = JSON.parse(readFileSync("package.json", "utf8"));

/** @type {import("esbuild").BuildOptions} */
const options = {
  entryPoints: ["src/index.ts"],
  // HACS looks for a file with the same name as the repository.
  outfile: `dist/${name}.js`,
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  define: { __VERSION__: JSON.stringify(version) },
  logLevel: "info",
};

if (process.argv.includes("--watch")) {
  const ctx = await context(options);
  await ctx.watch();
} else {
  await build(options);
}
