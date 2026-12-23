// Independently matched standard non-ensemble rows in CVPR 2025 Table 2 and arXiv:2503.06896v1.
// Units: parameter counts in thousands, then PSNR (dB) and SSIM for each dataset in order.
const datasets=['Set5','Set14','B100','Urban100','Manga109'];
const benchmarks={
 "2": {
  "SPIN": {
   "params": 497,
   "scores": [
    38.2,
    0.9615,
    33.9,
    0.9215,
    32.31,
    0.9015,
    32.79,
    0.934,
    39.18,
    0.9784
   ]
  },
  "CATANet": {
   "params": 477,
   "scores": [
    38.28,
    0.9617,
    33.99,
    0.9217,
    32.37,
    0.9023,
    33.09,
    0.9372,
    39.37,
    0.9784
   ]
  }
 },
 "3": {
  "SPIN": {
   "params": 569,
   "scores": [
    34.65,
    0.9293,
    30.57,
    0.8464,
    29.23,
    0.8089,
    28.71,
    0.8627,
    34.24,
    0.9489
   ]
  },
  "CATANet": {
   "params": 550,
   "scores": [
    34.75,
    0.93,
    30.67,
    0.8481,
    29.28,
    0.8101,
    29.04,
    0.8689,
    34.4,
    0.9499
   ]
  }
 },
 "4": {
  "SPIN": {
   "params": 555,
   "scores": [
    32.48,
    0.8983,
    28.8,
    0.7862,
    27.7,
    0.7415,
    26.55,
    0.7998,
    30.98,
    0.9156
   ]
  },
  "CATANet": {
   "params": 535,
   "scores": [
    32.58,
    0.8998,
    28.9,
    0.788,
    27.75,
    0.7427,
    26.87,
    0.8081,
    31.31,
    0.9183
   ]
  }
 }
};
