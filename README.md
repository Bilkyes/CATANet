# CATANet — Interactive Project Page & Supplementary Analysis

**Live Project Page:** [https://bilkyes.github.io/CATANet/](https://bilkyes.github.io/CATANet/)

An independent deep learning course project presenting an interactive project page, supplementary inference experiments, layer-wise token grouping maps, verified attention visualizations, and a comparison video for **CATANet (CVPR 2025)**:

> **CATANet: Efficient Content-Aware Token Aggregation for Lightweight Image Super-Resolution**
> Xin Liu, Jie Liu, Jie Tang, Gangshan Wu — *CVPR 2025*
> [Paper (CVF)](https://openaccess.thecvf.com/content/CVPR2025/papers/Liu_CATANet_Efficient_Content-Aware_Token_Aggregation_for_Lightweight_Image_Super-Resolution_CVPR_2025_paper.pdf) · [arXiv](https://arxiv.org/abs/2503.06896) · [Supplement](https://openaccess.thecvf.com/content/CVPR2025/supplemental/Liu_CATANet_Efficient_Content-Aware_CVPR_2025_supplemental.pdf) · [Official Code](https://github.com/EquationWalker/CATANet) · [Pretrained Weights (`v0.0`)](https://github.com/EquationWalker/CATANet/releases/tag/v0.0)

---

## Overview

At ×4 upscaling, CATANet gains **+6.96 dB** over bicubic interpolation on a regular brick wall, but only **+0.60 dB** on irregular grass. Starting from this contrast, the project page builds an interactive path from pixel-level image details down to CATANet's internal token groups and attention weights:

- **Before / After Comparison (`#cover`)** — Interactive divider, zoom toggle, and full-screen modal across 5 scenes (`Cat`, `Coffee`, `Brick`, `Camera`, `Grass`) and 3 scales (`×2`, `×3`, `×4`), comparing CATANet against `Bicubic`, fixed-weight `Raster order`, `Reference`, and `Low-res input`.
- **Local Patch Inspector (`#detail`)** — Synchronized 3-pane `72 × 72` patch viewer with live local ΔPSNR computation, 24-tile `Highest Δ` / `Lowest Δ` search, and one-click tracing into the model's feature maps.
- **Method Walkthrough (`#method`)** — Interactive 5-block architecture diagram (`3×3 Conv → 8 × [TAB → LRSA + Conv] → PixelShuffle → RGB`) paired with a 4-step 72-token animation illustrating `IASA` (intra-group) and `IRCA` (inter-group) paths.
- **Token Explorer (`#tokens`)** — Layer-by-layer (`RG 1–8`) inspection of real inference token clusters, reachable key windows, and same-group overlap (e.g., at Brick `×4` Layer 1, query `(52, 34)` reaches `512 / 5,435` same-group tokens, or `9.4%`).
- **Attention Weights (`#attention`)** — Dual-branch `IASA` spatial heatmap (`Mean` and heads `H1–H4`) and `IRCA` top-center distribution across all 8 residual groups, verified by recomputing `Q/K/V` across 120 queries (max absolute error `6.56 × 10⁻⁷`).
- **Paper Benchmarks & Supplementary Study (`#paper`, `#data`)** — Published DIV2K-trained `CATANet` vs. `SPIN` Table 2 metrics (standard inference without self-ensemble) presented separately from our 5-scene empirical study and downloadable `metrics.csv`.
- **Comparison Video (`#film`)** — 24-second 4-chapter `×4` showcase (`compare.webm`) with chapter seek buttons (`Cat`, `Coffee`, `Brick`, `Grass`).

---

## Summary of Supplementary Experiments

All 5 test images are `432 × 288` center crops from `scikit-image` (CC0), downsampled via Pillow bicubic interpolation and evaluated with official pretrained checkpoints (no retraining or self-ensemble) on the 8-bit BT.601 luminance channel with border crop equal to the scale factor. Full per-scene numbers are in [`metrics.csv`](metrics.csv).

| Scale | Bicubic PSNR / SSIM | CATANet PSNR / SSIM | Δ vs. Bicubic | Raster-Order PSNR / SSIM | Δ vs. Raster Order |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **×2** | 32.14 dB / 0.8957 | 35.76 dB / 0.9379 | **+3.62 dB** | 35.67 dB / 0.9377 | **+0.085 dB** |
| **×3** | 29.16 dB / 0.8143 | 32.18 dB / 0.8747 | **+3.02 dB** | 32.20 dB / 0.8745 | **−0.020 dB**\* |
| **×4** | 27.27 dB / 0.7422 | 30.42 dB / 0.8195 | **+3.15 dB** | 30.36 dB / 0.8189 | **+0.054 dB** |

\* *In the fixed-weight raster-order counterfactual (keeping pretrained weights intact while disabling content-based token reordering at inference), content-aware ordering improves PSNR in 12 of 15 scene-scale pairs. At ×3, 4 of 5 scenes improve, while Brick drops by `−0.182 dB` (`37.87` vs. `38.05 dB`), pulling the 5-image mean negative (leave-one-out mean without Brick is `+0.020 dB`).*

---

## Local & Offline Preview

This project page is fully self-contained (no external CDN, web fonts, or runtime backend required):

1. **Direct offline open**: Clone or download this repository and open `index.html` directly in a modern browser (`file://`). All comparison imagery and precomputed feature/attention traces are embedded in `pixels.js`, `groups.js`, and `trace.js`.
2. **Optional local server**:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000/`.

---

## Repository Structure

```text
.
├── index.html          # Main static project page
├── style.css           # Base layout and typography styles
├── interface.css       # Interactive control and visualization styles
├── edition.css         # Responsive layout and editorial theme overrides
├── app.js              # Core comparison slider, patch metrics, and state sync
├── interface.js        # Navigation, modal viewer, and video chapter controls
├── exhibits.js         # Architecture diagram and 4-step token reordering walkthrough
├── benchmarks.js       # Published Table 2 (CATANet vs. SPIN) data and charts
├── results.js          # Precomputed 5-scene supplementary metrics
├── pixels.js           # Embedded image data for zero-server offline preview
├── groups.js           # Per-layer token group assignments and key-window indices
├── trace.js            # Verified per-head IASA / IRCA attention weight traces
├── metrics.csv         # Per-scene, per-scale PSNR / SSIM / runtime table
├── compare.webm        # 24-second 4-chapter ×4 comparison video
└── media/              # Source PNG assets (inputs, outputs, group maps, video poster)
```

---

## Credits & Citation

- **Paper & Pretrained Models**: Official implementation and checkpoints by the CATANet authors at [EquationWalker/CATANet](https://github.com/EquationWalker/CATANet).
- **Sample Images**: CC0 test images (`chelsea`, `coffee`, `brick`, `camera`, `grass`) from [`scikit-image`](https://scikit-image.org/docs/stable/api/skimage.data.html).

```bibtex
@inproceedings{liu2025catanet,
  title={CATANet: Efficient Content-Aware Token Aggregation for Lightweight Image Super-Resolution},
  author={Liu, Xin and Liu, Jie and Tang, Jie and Wu, Gangshan},
  booktitle={Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)},
  year={2025}
}
```
