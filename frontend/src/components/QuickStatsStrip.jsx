import { calculateDistanceMeters } from "../utils/geo";

export default function QuickStatsStrip({ capsules, activePosition }) {
  const readyCount = capsules.filter((c) => c.isTimeReady).length;
  const unlockedCount = capsules.filter((c) => c.hasUnlocked).length;
  const nearby50mCount = capsules.filter((c) => {
    const [lng, lat] = c.location.coordinates;
    return (
      calculateDistanceMeters(activePosition.lat, activePosition.lng, lat, lng) <=
      50
    );
  }).length;

  return (
    <div className="mb-4 grid grid-cols-3 gap-3">
      <div className="rounded-xl border border-forest-200 bg-white px-4 py-2.5 shadow-sm">
        <p className="text-[11px] font-semibold text-forest-700">Within 50m</p>
        <p className="text-lg font-extrabold text-forest-600">{nearby50mCount}</p>
      </div>
      <div className="rounded-xl border border-forest-200 bg-white px-4 py-2.5 shadow-sm">
        <p className="text-[11px] font-semibold text-forest-700">Time Ready</p>
        <p className="text-lg font-extrabold text-forest-950">{readyCount}</p>
      </div>
      <div className="rounded-xl border border-forest-200 bg-white px-4 py-2.5 shadow-sm">
        <p className="text-[11px] font-semibold text-forest-700">Unlocked</p>
        <p className="text-lg font-extrabold text-forest-700">{unlockedCount}</p>
      </div>
    </div>
  );
}
