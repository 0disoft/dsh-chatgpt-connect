import { readFile } from "node:fs/promises";
import { build } from "esbuild";

const stripServerLocaleKeys = {
  name: "strip-server-locale-keys",
  setup(api) {
    api.onLoad({ filter: /[\\/]src[\\/]plugin[\\/]locale-[^\\/]+\.ts$/ }, async (args) => {
      const source = await readFile(args.path, "utf8");
      const trimmed = source.replace(
        /^\s*"(?:cli|auth)\.[^"]+":\s*(?:"(?:[^"\\]|\\.)*"|\n\s*"(?:[^"\\]|\\.)*"),?\r?\n/gm,
        "",
      );
      return { contents: trimmed, loader: "ts" };
    });
  },
};

await build({
  entryPoints: ["src/client/index.tsx"],
  outfile: "dist/client.js",
  format: "cjs",
  bundle: true,
  charset: "utf8",
  platform: "browser",
  target: "es2022",
  external: ["react", "react/jsx-runtime"],
  jsx: "automatic",
  minify: true,
  loader: { ".css": "text" },
  plugins: [stripServerLocaleKeys],
  banner: {
    js: 'window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;',
  },
  footer: { js: ";return module.exports}});" },
});
