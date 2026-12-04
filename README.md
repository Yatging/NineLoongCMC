# NINE LOONG CMC

A presentation-led project website for **NineLoongCMC_FPS**, built with Unreal Engine 5.7. The visual system follows the project's Canva presentation: dark navy backgrounds, condensed white/yellow display type, and cyan accents. It uses original local model previews and the project's yellow Nailong texture.

## Preview locally

Run `node scripts/serve.mjs`, then open the printed URL. No installation or build step is needed. Static website files live in `dist/`.

## Download and demonstration video

Edit `dist/game-config.json` and redeploy. `windows.url` links to the complete Windows ZIP. Keep all packaged files together after extraction.

The video showcase reserves a 16:9 player. Add an HTTPS MP4/WebM URL (or a relative asset path) to `video.url` to activate native playback. `video.poster` is optional, and `video.captionsUrl` accepts an English WebVTT captions file. No video file has been supplied yet, so the deployed page clearly displays a placeholder.

The online-play entrance and the website target mini-demo have been removed. The actual game runs locally after download.

## Website features

- Responsive typography and original project media.
- Accessible asset tabs and full-image viewer.
- Windows game download links.
- A reserved demonstration video player with loading-failure feedback.
- GitHub Pages publishing from `dist/`.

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

`node scripts/check.mjs` validates local references and release configuration and checks JavaScript syntax. Browser QA covers responsive layout, tabs, image dialogs, download links, and the video placeholder.
