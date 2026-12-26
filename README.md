# Dreamroot prototype

A clickable prototype of Dreamroot, a dream intention practice: a shared 30-night program first, then single-night dream incubation. Open the published page and use the **Jump to** menu to visit any moment.

This is a design prototype, not the app. Nothing you type leaves your browser.

## The look

The opening screen is painted in layers (`opening/`): `scene.js` moves the sky with WebGL, and the moon, houses and logo move with CSS. Without WebGL, or with reduced motion turned on, a still painting shows instead. Each option has a large painting and a simpler small one (`art/large`, `art/small`). When an option is opened, and on Home, `art/motion.js` moves its large painting gently, using a clean sky, an object mask and the stars kept for each one in `art/motion/`. The logo files are in `logo/` and `app-icon/`.

## The voice

Statements are read aloud by [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an open-source neural voice, running in the browser with ONNX Runtime Web. Suggested phrases are pre-recorded; anything typed is voiced on the spot after a one-time download of the voice files (about 140 MB). See `THIRD_PARTY_NOTICES.md`.
