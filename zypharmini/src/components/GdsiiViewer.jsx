import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, RotateCcw, Layers, MousePointer2 } from 'lucide-react';
import clsx from 'clsx';

const DEFAULT_LAYER_COLORS = {
    0: '#FF3B30',   // Metal 1
    1: '#4CD964',   // Metal 2
    2: '#007AFF',   // Metal 3
    3: '#FFCC00',   // Metal 4
    4: '#FF9500',   // Metal 5
    10: '#5856D6',  // Via
    20: '#8E8E93',  // Poly
    30: '#A2845E',  // Diffusion
};

export default function GdsiiViewer({ data, width = 800, height = 500 }) {
    const canvasRef = useRef(null);
    const [viewport, setViewport] = useState({ offsetX: 0, offsetY: 0, scale: 1 });
    const [layerVisibility, setLayerVisibility] = useState({});
    const [bbox, setBbox] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        if (!data?.cells?.[0]) return;
        const cell = data.cells[0];
        const bounds = computeBoundingBox(cell);
        setBbox(bounds);

        const layers = new Set();
        cell.polygons?.forEach(p => layers.add(p.layer));
        const visibility = {};
        layers.forEach(l => { visibility[l] = true; });
        setLayerVisibility(visibility);

        const padding = 40;
        const scaleX = (width - padding) / bounds.width;
        const scaleY = (height - padding) / bounds.height;
        const scale = Math.min(scaleX, scaleY);

        setViewport({
            offsetX: width / 2 - (bounds.minX + bounds.width / 2) * scale,
            offsetY: height / 2 - (bounds.minY + bounds.height / 2) * scale,
            scale,
        });
    }, [data, width, height]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !data?.cells?.[0]) return;
        const ctx = canvas.getContext('2d');
        const cell = data.cells[0];

        ctx.clearRect(0, 0, width, height);

        ctx.save();
        ctx.translate(viewport.offsetX, viewport.offsetY);
        ctx.scale(viewport.scale, viewport.scale);

        cell.polygons?.forEach(poly => {
            if (!layerVisibility[poly.layer]) return;
            const color = DEFAULT_LAYER_COLORS[poly.layer] || '#ffffff';
            ctx.fillStyle = color + '40';
            ctx.strokeStyle = color;
            ctx.lineWidth = 1 / viewport.scale;

            ctx.beginPath();
            poly.points.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p[0], p[1]);
                else ctx.lineTo(p[0], p[1]);
            });
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });

        ctx.restore();
    }, [viewport, layerVisibility, data, width, height]);

    const handleMouseDown = (e) => {
        setIsDragging(true);
        setLastMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        const dx = e.clientX - lastMousePos.x;
        const dy = e.clientY - lastMousePos.y;
        setViewport(v => ({ ...v, offsetX: v.offsetX + dx, offsetY: v.offsetY + dy }));
        setLastMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleWheel = (e) => {
        e.preventDefault();
        const rect = canvasRef.current.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        setViewport(v => ({
            scale: v.scale * delta,
            offsetX: mx - (mx - v.offsetX) * delta,
            offsetY: my - (my - v.offsetY) * delta
        }));
    };

    return (
        <div className="flex flex-col gap-2 my-4 border border-zinc-800 bg-zinc-900/50 rounded-lg overflow-hidden backdrop-blur-sm">
            <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-900/80">
                <div className="flex items-center gap-2 text-zinc-400 text-xs">
                    <Layers size={14} className="text-white" />
                    <span className="font-bold text-zinc-200">LAYOUT_VIEWER</span>
                    <span className="opacity-50">|</span>
                    <span>{data?.cells?.[0]?.name}</span>
                </div>
                <div className="flex gap-4">
                    <div className="flex gap-1">
                        {Object.keys(layerVisibility).map(l => (
                            <button
                                key={l}
                                onClick={() => setLayerVisibility(v => ({ ...v, [l]: !v[l] }))}
                                className={clsx(
                                    "w-3 h-3 rounded-full border border-white/20 transition-all",
                                    !layerVisibility[l] && "opacity-20 scale-75"
                                )}
                                style={{ backgroundColor: DEFAULT_LAYER_COLORS[l] || '#fff' }}
                            />
                        ))}
                    </div>
                    <button
                        onClick={() => setViewport(v => ({ ...v, scale: v.scale * 1.2 }))}
                        className="text-zinc-500 hover:text-white transition-colors"
                        title="Zoom In"
                    >
                        <Maximize2 size={14} />
                    </button>
                </div>
            </div>

            <div className="relative group">
                <canvas
                    ref={canvasRef}
                    width={width}
                    height={height}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={() => setIsDragging(false)}
                    onMouseLeave={() => setIsDragging(false)}
                    onWheel={handleWheel}
                    className={clsx(
                        "w-full cursor-crosshair transition-opacity",
                        isDragging ? "cursor-grabbing" : "cursor-grab"
                    )}
                />

                {/* Navigation Hint */}
                <div className="absolute bottom-4 right-4 text-[10px] text-zinc-500 bg-black/60 px-2 py-1 rounded backdrop-blur pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity flex gap-3">
                    <span className="flex items-center gap-1"><MousePointer2 size={10} /> DRAG TO PAN</span>
                    <span className="flex items-center gap-1"><RotateCcw size={10} /> SCROLL TO ZOOM</span>
                </div>
            </div>
        </div>
    );
}

function computeBoundingBox(cell) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    cell.polygons?.forEach(poly => {
        poly.points.forEach(([x, y]) => {
            minX = Math.min(minX, x); minY = Math.min(minY, y);
            maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
        });
    });
    return minX === Infinity ? { minX: 0, minY: 0, width: 100, height: 100 } : { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}
