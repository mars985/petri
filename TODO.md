src/
├── main.tsx                    # React entry
├── App.tsx                     # top-level layout: canvas + control panel
│
├── core/                       # ← pure sim logic. NO React, NO canvas, NO DOM.
│   ├── types.ts                # Simulation interface, Cell, Grid contracts
│   ├── storage/
│   │   ├── DenseGrid.ts        # Uint8Array, flat-indexed, bounded (Phase 3)
│   │   ├── ChunkedGrid.ts      # hashmap of 64×64 tiles, unbounded (Phase 5)
│   │   └── packKey.ts          # integer coord packing for chunk keys
│   │
│   ├── automata/               # one engine per family
│   │   ├── ElementaryCA.ts     # 1D rules 30/90/110/... (Phase 2)
│   │   ├── LifeLike.ts         # Conway, HighLife, Brian's Brain... (Phase 3)
│   │   ├── Turmite.ts          # Langton's ant, termites (Phase 5)
│   │   └── Wireworld.ts        # 4-state (Phase 6)
│   │
│   └── rules/                  # data, not logic
│       ├── elementary.ts       # rule numbers + presets
│       └── lifelike.ts         # B3/S23, B36/S23, Brian's Brain, etc.
│
├── render/                     # ← canvas only. NO React, NO sim logic.
│   ├── CanvasRenderer.ts       # ImageData buffer → drawImage upscale (Phase 1)
│   └── Viewport.ts             # pan/zoom transform, screen↔grid coords
│
├── engine/                     # ← the glue between core and the UI
│   └── SimulationLoop.ts       # rAF loop, speed accumulator, tick control (Phase 4)
│
├── ui/                         # ← React. NO sim logic in here.
│   ├── CanvasView.tsx          # owns the <canvas> ref, mounts renderer + loop
│   ├── ControlPanel.tsx        # play/pause, speed, reset, clear
│   ├── CASelector.tsx          # dropdown + rule-string input
│   └── hooks/
│       ├── useSimulation.ts    # holds sim/loop in refs, exposes controls
│       └── useCanvasInput.ts   # mouse → paint cells, drag → pan, wheel → zoom
│
├── patterns/                   # Phase 8
│   ├── rle.ts                  # RLE parse/serialize (Conway interop)
│   └── presets/                # glider, gun, wireworld clock, etc.
│
└── lib/                        # misc pure helpers
    └── benchmark.ts            # steps/sec harness (Phase 7)


CA -> grid data (window) -> Viewport -> grid data (viewport) -> CanvasRenderer

