import CostBreakdown from "./CostBreakdown";
import { DestinationResult } from "../types/destination";

type Props = {
  dest: DestinationResult;
  onOpenPlan: (dest: DestinationResult) => void;
  onToggleCompare: (name: string) => void;
  isCompared: boolean;
  nights: string;
  people: string;
  accommodation?: string;
};

export default function DestinationCard({
  dest,
  onOpenPlan,
  onToggleCompare,
  isCompared,
  nights,
  people,
  accommodation,
}: Props) {
  function searchUrl(type: "flights" | "hotels" | "villas") {
    const query =
      type === "flights"
        ? `טיסות ל${dest.name}`
        : type === "hotels"
        ? `מלונות ב${dest.name}`
        : `וילות ב${dest.name}`;

    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  }

  return (
    <article className="overflow-hidden rounded-[28px] border border-slate-200 bg-white text-slate-900 shadow-xl">
      <div className="relative">
        <img src={dest.image} alt={dest.name} className="h-72 w-full object-cover" />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent" />

        <div className="absolute bottom-6 right-6 left-6 flex items-end justify-between gap-4 text-white">
          <div>
            <h3 className="text-4xl font-black">
              {dest.name}, {dest.country}
            </h3>
            <p className="mt-1 text-sm text-slate-200">
              אזורי לינה: {dest.areas.join(", ")}
            </p>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/15 px-5 py-3 text-left backdrop-blur-md">
            <p className="text-4xl font-black">{dest.match}%</p>
            <p className="text-sm text-slate-200">התאמה</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-6">
        {dest.aiSummary && (
          <InfoBox title="הסבר חכם">
            <p className="leading-relaxed text-slate-600">{dest.aiSummary}</p>
          </InfoBox>
        )}

        <InfoBox title="אטרקציות">
          <div className="flex flex-wrap gap-2">
            {dest.attractions.map((item) => (
              <span
                key={item}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
              >
                {item}
              </span>
            ))}
          </div>
        </InfoBox>

        <InfoBox title="מסלול">
          <ol className="grid gap-2 pr-5 text-slate-600">
            {dest.dailyPlan.map((day, index) => (
              <li key={day}>
                <b className="text-slate-900">יום {index + 1}:</b> {day}
              </li>
            ))}
          </ol>
        </InfoBox>

        <CostBreakdown
          dest={dest}
          nights={nights}
          people={people}
          accommodation={accommodation}
        />

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            target="_blank"
            href={searchUrl("flights")}
            className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
          >
            חפש טיסות
          </a>

          <a
            target="_blank"
            href={searchUrl("hotels")}
            className="rounded-2xl bg-slate-900 px-5 py-3 font-bold text-white transition hover:bg-slate-800"
          >
            חפש מלונות
          </a>

          <a
            target="_blank"
            href={searchUrl("villas")}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-900 transition hover:bg-slate-50"
          >
            חפש וילות
          </a>

          <button
            onClick={() => onOpenPlan(dest)}
            className="rounded-2xl border border-blue-200 bg-blue-50 px-5 py-3 font-bold text-blue-700 transition hover:bg-blue-100"
          >
            פתח תכנון מלא
          </button>

          <button
            onClick={() => onToggleCompare(dest.name)}
            className="rounded-2xl border border-slate-200 bg-slate-100 px-5 py-3 font-bold text-slate-800 transition hover:bg-slate-200"
          >
            {isCompared ? "✓ נוסף להשוואה" : "הוסף להשוואה"}
          </button>
        </div>
      </div>
    </article>
  );
}

function InfoBox({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-slate-900">
      <h4 className="mb-3 text-lg font-black text-slate-900">{title}</h4>
      {children}
    </section>
  );
}