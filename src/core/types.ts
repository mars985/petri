// src/core/types.ts

/**
 * A cell's state is just a small integer (0..N).
 * - Conway/1D rules: 0 or 1
 * - Wireworld: 0=empty, 1=wire, 2=head, 3=tail
 * - Brian's Brain: 0=off, 1=dying, 2=on
 * Keeping it a number (not a union/enum) lets storage use Uint8Array
 * and lets the renderer map state→color with a flat palette lookup.
 */
export type CellState = number;

/** Integer grid coordinate. Can be negative (unbounded grids). */
export interface Coord {
  x: number;
  y: number;
}

/**
 * Inclusive-min, exclusive-max bounding box of cells worth drawing.
 * Bounded grids return their fixed extent; unbounded grids return the
 * current frontier (live cells + agents). The renderer/viewport uses
 * this for "fit to content" and to know what region to scan.
 */
export interface Bounds {
  minX: number;
  minY: number;
  maxX: number; // exclusive
  maxY: number; // exclusive
}

/**
 * Storage abstraction. DenseGrid (bounded) and ChunkedGrid (unbounded)
 * both implement this. Automata talk to this, never to a raw array,
 * so swapping storage in Phase 5 touches nothing else.
 */
export interface Grid {
  get(x: number, y: number): CellState;
  set(x: number, y: number, value: CellState): void;
  /** Bounding box of non-zero cells (for rendering & fit-to-content). */
  getBounds(): Bounds;
  /** Reset all cells to 0. */
  clear(): void;
}

export interface Palette {
  /** palette[state] = 0xRRGGBB. */
  colors: number[];
}

export interface Simulation {
  readonly id: string;
  readonly name: string;

  readonly stateCount: number;
  /** How this sim wants to be colored. */
  readonly palette: Palette;

  /** Advance exactly one generation/tick. */
  step(): void;

  /** Generations elapsed since reset. */
  readonly generation: number;

  getCell(x: number, y: number): CellState;
  setCell(x: number, y: number, value: CellState): void;

  /** Region worth drawing. Renderer iterates this. */
  getBounds(): Bounds;

  /** Wipe to empty initial state; generation → 0. */
  clear(): void;

  /**
   * Optional: agents (ants/termites) that the renderer draws on top of
   * the grid as distinct markers. Empty/absent for grid-only CA.
   */
  readonly agents?: ReadonlyArray<Agent>;
}

export interface Agent {
  x: number;
  y: number;
  /** 0=N,1=E,2=S,3=W (turmites). Omit for agents without heading. */
  heading?: number;
  /** Internal FSM state for multi-state turmites. */
  state?: number;
  /** Render color, 0xRRGGBB. */
  color: number;
}

/**
 * Factory contract. The CA selector in the UI holds a list of these and
 * calls create() to spin up a fresh sim. Keeps construction params
 * (grid size, rule string, seed) out of the Simulation interface itself.
 */
export interface SimulationFactory {
  readonly id: string;
  readonly name: string;
  /** "1d" | "2d" — lets the UI/renderer pick layout (scrolling vs grid). */
  readonly kind: "1d" | "2d";
  create(options?: Record<string, unknown>): Simulation;
}