# Motion Graph · Code to Video · sample_019801

ClawHunt problem 5085（第 100/100 批，号段 sample_019801 – sample_020000）的投标 demo 单组样片。

- 成片：`demo.mp4`（10.0 s / 1920×1080 / 30 fps / H.264 CRF18 / yuv420p / faststart）
- 唯一事实源：`scene.js`（`t → SVG`）；先把代码写死，再由它渲染出视频，所以源码与视频天然一致
- 管线：`node emit_frames.js 300 frames_svg 30` → cairosvg 并行栅格化 → ffmpeg 合成
- 重跑（本机实测 144 s）：`uv run --with cairosvg --with imageio-ffmpeg python3 render_fast.py --frames 300 --out demo.mp4`
- 字体：Noto Sans / 系统无衬线（OFL-1.1）；无 CDN 依赖，离线可复现
- 页面：`index.html` 内含浏览器实时重算（`requestAnimationFrame` 调 `renderAt(t)`），可对照成片

数据来源：全部由本仓库代码自主生成，未采集或改编第三方素材。
