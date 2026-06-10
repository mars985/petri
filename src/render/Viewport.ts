import type { Grid, Bounds } from "../core/types";

export class Viewport {
    private offsetX = 0;
    private offsetY = 0;
    private scaleX = 1;
    private scaleY = 1;

    /**
     * Pans the viewport by (tx, ty) and returns a new Grid whose (0,0)
     * corresponds to (offsetX, offsetY) in the source grid, scaled by
     * (scaleX, scaleY) world cells per viewport pixel.
     */
    translate(grid: Grid, tx: number, ty: number): Grid {
        this.offsetX += tx;
        this.offsetY += ty;

        const offsetX = this.offsetX;
        const offsetY = this.offsetY;
        const scaleX = this.scaleX;
        const scaleY = this.scaleY;

        return {
            get(x, y) {
                return grid.get(offsetX + Math.floor(x / scaleX), offsetY + Math.floor(y / scaleY));
            },
            set(x, y, value) {
                grid.set(offsetX + Math.floor(x / scaleX), offsetY + Math.floor(y / scaleY), value);
            },
            getBounds(): Bounds {
                const b = grid.getBounds();
                return {
                    minX: (b.minX - offsetX) * scaleX,
                    minY: (b.minY - offsetY) * scaleY,
                    maxX: (b.maxX - offsetX) * scaleX,
                    maxY: (b.maxY - offsetY) * scaleY,
                };
            },
            clear() {
                grid.clear();
            },
        };
    }

    /**
     * Zooms by (sx, sy), keeping the world point currently at the center
     * of a viewportWidth x viewportHeight viewport fixed in place.
     */
    scale(sx: number, sy: number, viewportWidth: number, viewportHeight: number) {
        const pivotX = this.offsetX + (viewportWidth / 2) / this.scaleX;
        const pivotY = this.offsetY + (viewportHeight / 2) / this.scaleY;

        this.scaleX *= sx;
        this.scaleY *= sy;

        this.offsetX = pivotX - (viewportWidth / 2) / this.scaleX;
        this.offsetY = pivotY - (viewportHeight / 2) / this.scaleY;
    }

    /** Resets zoom to 100%, keeping the current view center fixed in place. */
    resetZoom(viewportWidth: number, viewportHeight: number) {
        const pivotX = this.offsetX + (viewportWidth / 2) / this.scaleX;
        const pivotY = this.offsetY + (viewportHeight / 2) / this.scaleY;

        this.scaleX = 1;
        this.scaleY = 1;

        this.offsetX = pivotX - viewportWidth / 2;
        this.offsetY = pivotY - viewportHeight / 2;
    }
}
