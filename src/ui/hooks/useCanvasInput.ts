import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export const PAN_STEP = 1;

const PAN_KEYS: Record<string, [number, number]> = {
    ArrowLeft: [-PAN_STEP, 0],
    ArrowRight: [PAN_STEP, 0],
    ArrowUp: [0, -PAN_STEP],
    ArrowDown: [0, PAN_STEP],
};
export const ZOOM_FACTOR = 1.05;
const ZOOM_KEYS: Record<string, number> = {
    '+': ZOOM_FACTOR,
    '=': ZOOM_FACTOR,
    '-': 1 / ZOOM_FACTOR,
    '_': 1 / ZOOM_FACTOR,
};

/**
 * Tracks pending viewport pan/zoom input from the keyboard, mouse drag,
 * and on-screen controls. Deltas accumulate between calls to
 * consumePan()/consumeZoom() so the render loop can apply them at its
 * own pace.
 */
export function useCanvasInput(canvasRef?: RefObject<HTMLCanvasElement | null>) {
    const panRef = useRef({ tx: 0, ty: 0 });
    const zoomRef = useRef({ zx: 1, zy: 1 });

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const pan = PAN_KEYS[e.key];
            if (pan) {
                e.preventDefault();
                panRef.current = {
                    tx: panRef.current.tx + pan[0],
                    ty: panRef.current.ty + pan[1],
                };
                return;
            }

            const zoom = ZOOM_KEYS[e.key];
            if (zoom) {
                e.preventDefault();
                zoomRef.current = {
                    zx: zoomRef.current.zx * zoom,
                    zy: zoomRef.current.zy * zoom,
                };
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
        const canvas = canvasRef?.current;
        if (!canvas) return;

        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const onMouseDown = (e: MouseEvent) => {
            dragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
            canvas.style.cursor = 'grabbing';
        };

        const onMouseMove = (e: MouseEvent) => {
            if (!dragging) return;
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const dx = (e.clientX - lastX) * scaleX;
            const dy = (e.clientY - lastY) * scaleY;
            lastX = e.clientX;
            lastY = e.clientY;
            panRef.current = {
                tx: panRef.current.tx - dx,
                ty: panRef.current.ty - dy,
            };
        };

        const onMouseUp = () => {
            dragging = false;
            canvas.style.cursor = 'grab';
        };

        // Imperative DOM style mutation via ref is the standard pattern for cursor feedback.
        // eslint-disable-next-line react-hooks/immutability
        canvas.style.cursor = 'grab';
        canvas.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        return () => {
            canvas.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
    }, [canvasRef]);

    const consumePan = useCallback(() => {
        const pan = panRef.current;
        panRef.current = { tx: 0, ty: 0 };
        return pan;
    }, []);

    const consumeZoom = useCallback(() => {
        const zoom = zoomRef.current;
        zoomRef.current = { zx: 1, zy: 1 };
        return zoom;
    }, []);

    /** Queue a pan in grid units, e.g. from on-screen direction buttons. */
    const panBy = useCallback((dx: number, dy: number) => {
        panRef.current = {
            tx: panRef.current.tx + dx,
            ty: panRef.current.ty + dy,
        };
    }, []);

    /** Queue a zoom by the given factor, e.g. from on-screen zoom buttons. */
    const zoomBy = useCallback((factor: number) => {
        zoomRef.current = {
            zx: zoomRef.current.zx * factor,
            zy: zoomRef.current.zy * factor,
        };
    }, []);

    return { consumePan, consumeZoom, panBy, zoomBy };
}
