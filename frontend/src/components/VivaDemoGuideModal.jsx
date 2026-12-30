import { X, Compass, Navigation, Lock, Unlock } from "lucide-react";

export default function VivaDemoGuideModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-forest-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-forest-950">
            GeoDrop Viva Demo Guide
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-forest-700 hover:bg-forest-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-xs text-forest-700">
          Show the examiner how MongoDB 2dsphere + Browser Geolocation lock
          memories to a physical 50-meter radius:
        </p>

        <ol className="mt-4 space-y-3 text-xs text-forest-900">
          <li className="flex items-start gap-2.5 rounded-xl bg-forest-50 p-3">
            <Compass className="h-4 w-4 shrink-0 text-forest-600 mt-0.5" />
            <span>
              <strong>1. Seed or Drop Pins:</strong> Click{" "}
              <em>Seed Demo Capsules</em> or click any spot on the map to drop
              a capsule with <em>Ready Now (Demo)</em>.
            </span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-forest-50 p-3">
            <Lock className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              <strong>2. Prove Distance Lock:</strong> Select a capsule farther
              than 50m and click <em>Unlock Capsule</em> — MongoDB{" "}
              <code>$geoNear</code> rejects it with the exact distance in meters.
            </span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-forest-50 p-3">
            <Navigation className="h-4 w-4 shrink-0 text-forest-600 mt-0.5" />
            <span>
              <strong>3. Toggle Simulate Location:</strong> Switch{" "}
              <em>Simulate Location: ON</em> in the navbar, then click{" "}
              <em>Teleport Here (Demo)</em> or move your simulated GPS into the
              50m dashed green circle.
            </span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-forest-50 p-3">
            <Unlock className="h-4 w-4 shrink-0 text-forest-600 mt-0.5" />
            <span>
              <strong>4. Unlock & Inspect Vault:</strong> Click{" "}
              <em>Unlock Capsule</em> to reveal the secret and see it saved
              under <em>My Vault → Unlocked by Me</em>.
            </span>
          </li>
        </ol>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-forest-600 px-4 py-2 text-xs font-bold text-white hover:bg-forest-700"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
