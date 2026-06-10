import type { Grid } from "../core/types";

export class CanvasRenderer {
    constructor() { }
    drawGrid(
        ctx: CanvasRenderingContext2D,
        img: ImageData,
        grid: Grid,
        palette: number[],   // palette[state] = 0xRRGGBB
        width: number,
        height: number,
    ) {
        const data = img.data;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const state = grid.get(x, y);
                const color = palette[state] ?? 0;
                const i = (y * width + x) * 4;
                data[i] = (color >> 16) & 0xff; // R
                data[i + 1] = (color >> 8) & 0xff; // G
                data[i + 2] = color & 0xff; // B
                data[i + 3] = 255; // A
            }
        }
        ctx.putImageData(img, 0, 0);
    }
};
