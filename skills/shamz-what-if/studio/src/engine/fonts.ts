import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import { STUDIO } from '../studio.config';

// $shamz system font stacks: no bundled or third-party fonts, nothing fetched at render time.
// A local title face from studio.config.ts (your own brand font in public/) still loads offline.

if (STUDIO.titleFont) loadFont({ family: STUDIO.titleFont.family, url: staticFile(STUDIO.titleFont.file), weight: STUDIO.titleFont.weight });

export const FONT = {
  title: STUDIO.titleFont ? STUDIO.titleFont.family : "Impact, 'Arial Narrow Bold', 'Franklin Gothic Medium', system-ui, sans-serif",
  ui: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
  hand: "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive",
};
