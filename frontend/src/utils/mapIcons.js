import L from "leaflet";

/**
 * Custom SVG Leaflet markers so pins look crisp and never break on missing PNG assets.
 */
export function createUserMarkerIcon(isSimulating) {
  const ringColor = isSimulating ? "#16a34a" : "#10b981";
  const badgeText = isSimulating ? "SIM" : "YOU";

  return L.divIcon({
    className: "",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `
      <div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:0;border-radius:9999px;background:${ringColor};opacity:0.22;border:2px solid ${ringColor};"></span>
        <span style="width:16px;height:16px;border-radius:9999px;background:${ringColor};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(12,39,25,0.35);"></span>
        <span style="position:absolute;top:-16px;background:#0c2719;color:#e1f6e8;font-size:9px;font-weight:700;padding:1px 5px;border-radius:9999px;letter-spacing:0.04em;">${badgeText}</span>
      </div>
    `,
  });
}

export function createCapsuleMarkerIcon({ hasUnlocked, isReadyNow, isSelected }) {
  const fill = hasUnlocked
    ? "#16a34a"
    : isReadyNow
      ? "#059669"
      : "#d97706";
  const ring = isSelected ? "0 0 0 4px rgba(52, 168, 100, 0.35)" : "0 4px 12px rgba(12,39,25,0.28)";

  return L.divIcon({
    className: "",
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:30px;height:30px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:${fill};border:2.5px solid #ffffff;box-shadow:${ring};display:flex;align-items:center;justify-content:center;">
          <div style="width:9px;height:9px;border-radius:9999px;background:#ffffff;transform:rotate(45deg);"></div>
        </div>
      </div>
    `,
  });
}

export function createDraftPinIcon() {
  return L.divIcon({
    className: "",
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:30px;height:30px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:#24884f;border:2.5px dashed #e1f6e8;box-shadow:0 4px 14px rgba(36,136,79,0.45);display:flex;align-items:center;justify-content:center;">
          <div style="width:8px;height:8px;border-radius:9999px;background:#e1f6e8;transform:rotate(45deg);"></div>
        </div>
      </div>
    `,
  });
}
