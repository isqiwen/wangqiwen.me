// This script runs on postinstall and copies the required font files from
// node_modules into the public directory. The app uses variable WOFF2 fonts;
// Next's Open Graph renderer requires the WOFF faces listed below.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, "..", "..");

const fontPaths = [
  "node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2",
  "node_modules/@fontsource-variable/inter/files/inter-latin-opsz-italic.woff2",
  "node_modules/@fontsource-variable/literata/files/literata-latin-opsz-normal.woff2",
  "node_modules/@fontsource-variable/literata/files/literata-latin-opsz-italic.woff2",
  "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2",
  "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
  "node_modules/@fontsource/inter/files/inter-latin-300-normal.woff",
  "node_modules/@fontsource/inter/files/inter-latin-500-normal.woff",
  "node_modules/@fontsource/inter/files/inter-latin-600-normal.woff",
  "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff",
];

const missingFonts = [];

const ensureDirectoryExistence = directoryPath => {
  if (fs.existsSync(directoryPath)) {
    return;
  }

  fs.mkdirSync(directoryPath, { recursive: true });
};

fontPaths.forEach(relativePath => {
  const src = path.join(projectRoot, relativePath);

  if (!fs.existsSync(src)) {
    missingFonts.push(relativePath);
    return;
  }

  const fileName = path.basename(src);
  const destDirectory = path.join(projectRoot, "public", "fonts");
  const dest = path.join(destDirectory, fileName);

  ensureDirectoryExistence(destDirectory);

  fs.copyFileSync(src, dest);
  console.log(`Copied ${src} to ${dest}`);
});

if (missingFonts.length > 0) {
  console.warn(
    [
      "Some font files could not be found.",
      "If you recently upgraded @fontsource packages, update the",
      "paths in scripts/dev/init-fonts.mjs accordingly.",
      "Missing files:",
      ...missingFonts.map(fontPath => ` - ${fontPath}`),
    ].join("\n")
  );
}
