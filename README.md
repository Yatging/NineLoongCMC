# NINE LOONG CMC

A presentation-led project website for **NineLoongCMC_FPS**, built with Unreal Engine 5.7. The visual system follows the project's Canva presentation: dark navy backgrounds, condensed white/yellow display type, and cyan accents. It uses original local model previews and the project's yellow Nailong texture.

## Preview locally

Run `node scripts/serve.mjs`, then open the printed URL. No installation or build step is needed. Static website files live in `dist/`.

## Connect the Windows build and online game

Edit **`dist/game-config.json`** and redeploy. Empty URLs intentionally show an unavailable state, never a fake download or a fake playable game.

```json
{
  "windows": {
    "url": "https://github.com/Yatging/NineLoongCMC/releases/download/v1.0/NineLoongCMC-Windows.zip",
    "version": "1.0",
    "fileName": "NineLoongCMC-Windows.zip",
    "size": ""
  },
  "online": {
    "url": "https://YOUR-GAME-STREAMING-HOST.example/player",
    "mode": "external"
  }
}
```

The URLs above are examples. They are **not** active game releases. The shipped configuration leaves both URLs empty.

- **Windows:** package the UE project for Windows, ZIP the complete packaged folder, and attach it to a GitHub Release or an appropriate download host. Enter the real asset URL. A UE executable normally requires its adjacent packaged files, so distributing the complete ZIP is recommended. A direct EXE URL also works if your distribution is self-contained.
- **Online:** a browser cannot execute a Windows `.exe`. Run the packaged game on a suitable host, provide a browser player such as an Unreal Pixel Streaming frontend, and set its HTTPS player URL. `mode: "external"` opens a new tab. `mode: "embed"` loads an iframe only after the visitor explicitly starts the session. The host must allow framing. A separate-tab fallback remains available. This repository does not provision a game server or signaling service.
- Version, filename, and file size are optional display fields. Only HTTPS or same-origin URLs are accepted. Do not put secrets or private service credentials in the public JSON file.

## Website features

- Responsive layout and locally hosted Barlow / Barlow Condensed fonts.
- Accessible asset tabs, full-image viewer, keyboard navigation, and reduced-motion support.
- A three-target mechanic demonstration with counters, victory feedback, and reset. This is explicitly labeled as a website demo, not the full UE game or the final game target count.
- Windows download and online-play launch dialogs with real availability states.
- GitHub Pages deployment workflow, plus the configured Sites deployment manifest.

## GitHub Pages

The included workflow publishes `dist/` after a push to `main`. In repository **Settings → Pages**, choose **GitHub Actions** as the source. The workflow uses the repository's normal Pages environment and minimal permissions. If Pages is not enabled yet, the workflow may need that one-time repository setting before it can succeed.

## Media provenance

- `nailong.png`: original `Nailong_Standee_v01/Textures/T_Nailong_Front.png`.
- `cmc-building.png`, `cmc-floors.png`: original `CMC_Structure_v01` development previews.
- `standee-model.png`: original `Nailong_Standee_v01/Preview_Standee.png`.
- `leak-obstacle.png`: original `SCM_LeakObstacle_v01/Preview_Assembly.png`.
- `cmc-sign.png`: original `CMC_Rebuild_v09/Installed_FrontSign.png`.

The model previews document project development. They are not presented as final in-game screenshots. The project name, character references, and Unreal Engine references belong to their respective owners. No license to redistribute third-party character assets is implied.

Fonts are Barlow and Barlow Condensed, copyright their respective authors, distributed under the SIL Open Font License. See `dist/assets/OFL.txt`.

## Checks

`node scripts/check.mjs` validates local references and release configuration and checks JavaScript syntax. Browser QA covers responsive layout, tabs, image dialogs, target counting/reset, and the release launch paths.
