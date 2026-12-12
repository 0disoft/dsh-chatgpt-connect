import { build } from "esbuild";
await build({
  entryPoints: ["src/client/index.tsx"],
  outfile: "dist/client.js",
  format: "cjs",
  bundle: true,
  platform: "browser",
  target: "es2022",
  external: ["react", "react/jsx-runtime"],
  jsx: "automatic",
  minify: true,
  loader: { ".css": "text" },
  banner: {
    js: 'window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;',
  },
  footer: { js: ";return module.exports}});" },
});
