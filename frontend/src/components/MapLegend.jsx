export default function MapLegend() {
  return (
    <div className="pointer-events-none absolute right-3 top-3 z-[400] hidden sm:flex flex-col gap-1.5 rounded-xl border border-forest-200 bg-white/90 px-3 py-2 text-[11px] font-semibold text-forest-900 shadow-sm backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-forest-600" />
        <span>Time Ready / Unlocked</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
        <span>Time Locked (Future)</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full border-2 border-dashed border-forest-600 bg-forest-200" />
        <span>50m Unlock Zone</span>
      </div>
    </div>
  );
}
