import { useRef, useEffect, useCallback } from "react";
import { useDaw } from "../../context/DawContext";

const PIXELS_PER_SECOND = 60;
const RULER_HEIGHT = 30;

export default function Timeline() {
  const { project, currentTime, setCurrentTime, isPlaying } = useDaw();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalWidth = project.totalDuration * PIXELS_PER_SECOND;
  const beatInterval = 60 / project.bpm;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, rect.width, rect.height);

    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = "#374151";
    ctx.fillStyle = "#9ca3af";
    ctx.font = "10px monospace";

    for (let t = 0; t <= project.totalDuration; t += beatInterval) {
      const x = t * PIXELS_PER_SECOND;
      if (x > rect.width) break;

      const isBar = Math.abs(t % (beatInterval * 4)) < 0.001 || t === 0;
      ctx.strokeStyle = isBar ? "#6b7280" : "#374151";
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, rect.height);
      ctx.stroke();

      if (isBar) {
        const barNum = Math.round(t / (beatInterval * 4)) + 1;
        ctx.fillStyle = "#d1d5db";
        ctx.fillText(`${barNum}`, x + 3, 10);
      }
    }
  }, [project.totalDuration, beatInterval]);

  useEffect(() => {
    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [draw]);

  const handleClick = (e: React.MouseEvent) => {
    if (isPlaying) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scrollLeft = (e.currentTarget as HTMLElement).scrollLeft;
    const x = e.clientX - rect.left + scrollLeft;
    const time = x / PIXELS_PER_SECOND;
    setCurrentTime(Math.max(0, Math.min(project.totalDuration, time)));
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className="relative cursor-pointer overflow-x-auto border-b border-gray-700 select-none"
      style={{ height: RULER_HEIGHT }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: totalWidth, height: RULER_HEIGHT }}
        className="block"
      />
      {isPlaying && (
        <div
          className="absolute top-0 h-full w-0.5 bg-red-500 z-10 pointer-events-none"
          style={{ left: currentTime * PIXELS_PER_SECOND }}
        />
      )}
    </div>
  );
}
