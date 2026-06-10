import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import {
    Play, Pause, Plus, Minus, RotateCcw,
    ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
} from 'lucide-react';
import { PAN_STEP, ZOOM_FACTOR } from '../hooks/useCanvasInput';

const ZOOM_IN_FACTOR = ZOOM_FACTOR;
const ZOOM_OUT_FACTOR = 1 / ZOOM_FACTOR;

interface ControlPanelProps {
    isPaused: boolean;
    onTogglePause: () => void;
    onPan: (dx: number, dy: number) => void;
    onZoom: (factor: number) => void;
    onResetView: () => void;
}

function IconBtn({ label, onClick, children }: {
    label: string;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={onClick} aria-label={label}>
                    {children}
                </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}

export default function ControlPanel({ isPaused, onTogglePause, onPan, onZoom, onResetView }: ControlPanelProps) {
    return (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col gap-3 bg-white border border-border rounded-lg px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-green-500'}`} />
                <span className="text-xs text-muted-foreground">
                    {isPaused ? 'Paused' : 'Running'}
                </span>
            </div>

            <div className="flex items-end gap-4">
                <div className="flex flex-col items-center gap-1.5">
                    <IconBtn label={isPaused ? 'Resume' : 'Pause'} onClick={onTogglePause}>
                        {isPaused
                            ? <Play className="h-4 w-4 text-green-500" />
                            : <Pause className="h-4 w-4 text-amber-500" />}
                    </IconBtn>
                    <span className="text-[11px] text-muted-foreground">simulation</span>
                </div>

                <Separator orientation="vertical" className="h-auto self-stretch" />

                <div className="flex flex-col items-center gap-1.5">
                    <div className="flex gap-1">
                        <IconBtn label="Zoom in"  onClick={() => onZoom(ZOOM_IN_FACTOR)}>
                            <Plus className="h-4 w-4" />
                        </IconBtn>
                        <IconBtn label="Zoom out" onClick={() => onZoom(ZOOM_OUT_FACTOR)}>
                            <Minus className="h-4 w-4" />
                        </IconBtn>
                        <IconBtn label="Reset zoom to 100%" onClick={onResetView}>
                            <RotateCcw className="h-4 w-4" />
                        </IconBtn>
                    </div>
                    <span className="text-[11px] text-muted-foreground">zoom</span>
                </div>

                <Separator orientation="vertical" className="h-auto self-stretch" />

                <div className="flex flex-col items-center gap-1.5">
                    <div className="flex gap-1">
                        <IconBtn label="Pan up"    onClick={() => onPan(0, -PAN_STEP)}>
                            <ArrowUp className="h-4 w-4" />
                        </IconBtn>
                        <IconBtn label="Pan down"  onClick={() => onPan(0, PAN_STEP)}>
                            <ArrowDown className="h-4 w-4" />
                        </IconBtn>
                        <IconBtn label="Pan left"  onClick={() => onPan(-PAN_STEP, 0)}>
                            <ArrowLeft className="h-4 w-4" />
                        </IconBtn>
                        <IconBtn label="Pan right" onClick={() => onPan(PAN_STEP, 0)}>
                            <ArrowRight className="h-4 w-4" />
                        </IconBtn>
                    </div>
                    <span className="text-[11px] text-muted-foreground">pan</span>
                </div>
            </div>
        </div>
    );
}