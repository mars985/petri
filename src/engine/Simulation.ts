import { CanvasRenderer } from '../render/CanvasRenderer';
import { Viewport } from '../render/Viewport';
import { createCheckerboardGrid, checkerboardPalette } from '../core/automata/ElementaryCA';
import type { Grid } from '../core/types';

export const COLS = 64;
export const FPS = 24;

export interface SimulationInput {
    consumePan: () => { tx: number; ty: number };
    consumeZoom: () => { zx: number; zy: number };
}

/**
 * Owns the grid, viewport, and renderer for a canvas of fixed size.
 * Recreate when the canvas dimensions change.
 */
export class Simulation {
    private renderer = new CanvasRenderer();
    private viewport = new Viewport();
    private grid: Grid;
    private img: ImageData;
    private ctx: CanvasRenderingContext2D;
    private cols: number;
    private rows: number;
    private intervalId?: ReturnType<typeof setInterval>;
    private input?: SimulationInput;

    constructor(ctx: CanvasRenderingContext2D, cols: number, rows: number) {
        this.ctx = ctx;
        this.cols = cols;
        this.rows = rows;
        this.img = ctx.createImageData(cols, rows);
        this.grid = createCheckerboardGrid(cols, rows);
    }

    /** Zoom by (sx, sy) about the viewport center. */
    zoom(sx: number, sy: number) {
        this.viewport.scale(sx, sy, this.cols, this.rows);
    }

    /** Pan the viewport by (tx, ty) and draw the resulting view. */
    render(tx: number, ty: number) {
        const view = this.viewport.translate(this.grid, tx, ty);
        this.renderer.drawGrid(this.ctx, this.img, view, checkerboardPalette, this.cols, this.rows);
    }

    /** Resets zoom to 100%, keeping the current view center fixed, and redraws. */
    resetZoom() {
        this.viewport.resetZoom(this.cols, this.rows);
        this.render(0, 0);
    }

    /** Starts the tick loop, consuming pan/zoom input and rendering each frame. */
    start(input: SimulationInput) {
        this.input = input;
        this.intervalId = setInterval(() => {
            const { consumePan, consumeZoom } = this.input!;
            const { tx, ty } = consumePan();
            const { zx, zy } = consumeZoom();
            this.zoom(zx, zy);
            this.render(tx, ty);
        }, 1000 / FPS);
    }

    /** Stops the tick loop. */
    stop() {
        clearInterval(this.intervalId);
        this.intervalId = undefined;
    }

    /** Pauses or resumes the tick loop without losing viewport state. */
    setPaused(paused: boolean) {
        if (paused) {
            this.stop();
        } else if (!this.intervalId && this.input) {
            this.start(this.input);
        }
    }
}
