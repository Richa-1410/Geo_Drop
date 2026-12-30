const CATEGORY_STYLES = {
  memory: "bg-forest-100 text-forest-800 border-forest-200",
  secret: "bg-emerald-100 text-emerald-900 border-emerald-200",
  wish: "bg-teal-100 text-teal-900 border-teal-200",
  note: "bg-lime-100 text-lime-900 border-lime-200",
};

export default function CategoryBadge({ category = "memory" }) {
  const style =
    CATEGORY_STYLES[category] ||
    "bg-forest-100 text-forest-800 border-forest-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style}`}
    >
      {category}
    </span>
  );
}
