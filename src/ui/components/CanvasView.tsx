import { useEffect, useRef, useState } from 'react';
import { Simulation, COLS } from '../../engine/Simulation';
import { useCanvasInput } from '../hooks/useCanvasInput';
import ControlPanel from './ControlPanel';

function getRows() {
    return Math.round(COLS * window.innerHeight / window.innerWidth);
}

function CanvasView() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const simulationRef = useRef<Simulation | null>(null);
    const [rows, setRows] = useState(getRows);
    const [isPaused, setIsPaused] = useState(false);
    const { consumePan, consumeZoom, panBy, zoomBy } = useCanvasInput(canvasRef);

    useEffect(() => {
        const onResize = () => setRows(getRows());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const simulation = new Simulation(ctx, COLS, rows);
        simulationRef.current = simulation;
        if (!isPaused) simulation.start({ consumePan, consumeZoom });

        return () => {
            simulation.stop();
            simulationRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rows, consumePan, consumeZoom]);

    const togglePause = () => {
        setIsPaused((paused) => {
            simulationRef.current?.setPaused(!paused);
            return !paused;
        });
    };

    const resetZoom = () => {
        simulationRef.current?.resetZoom();
    };

    return (
        <>
            <canvas
                ref={canvasRef}
                width={COLS}
                height={rows}
                style={{ width: '100vw', height: '100vh', imageRendering: 'pixelated' }}
            />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <ControlPanel
                    isPaused={isPaused}
                    onTogglePause={togglePause}
                    onPan={panBy}
                    onZoom={zoomBy}
                    onResetView={resetZoom}
                />
            </div>
        </>
    );
}

export default CanvasView;
