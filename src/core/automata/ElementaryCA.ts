import type { Grid } from '../types';

export function createCheckerboardGrid(width: number, height: number): Grid {
    return {
        get(x, y) {
            if (x <= 1 && x >= -1 && y <= 1 && y >= -1) // center
                return 2;
            return (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0 ? 1 : 0;
        },
        set() { },
        getBounds() { return { minX: 0, minY: 0, maxX: width, maxY: height }; },
        clear() { },
    };
}

export const checkerboardPalette = [0xffffff, 0x000000, 0x00ffff];
