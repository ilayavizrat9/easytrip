import { DestinationResult } from "../types/destination";

type Props = {
  dest: DestinationResult;
  nights: string;
  people: string;
  accommodation?: string;
};

export default function CostBreakdown({
  dest,
  nights,
  people,
  accommodation,
}: Props) {
  const nightsNum = Number(nights) || 5;
  const peopleNum = Number(people) || 2;

  const level =
    dest.budget === "נמוך"
      ? {
          flight: 900,
          hotelNight: 220,
          villaNight: 900,
          apartmentNight: 450,
          hostelNight: 120,
          foodDay: 110,
          attractions: 250,
          nightlife: 250,
          transport: 150,
        }
      : dest.budget === "בינוני"
      ? {
          flight: 1300,
          hotelNight: 350,
          villaNight: 1400,
          apartmentNight: 650,
          hostelNight: 180,
          foodDay: 160,
          attractions: 350,
          nightlife: 400,
          transport: 220,
        }
      : {
          flight: 1900,
          hotelNight: 600,
          villaNight: 2200,
          apartmentNight: 950,
          hostelNight: 260,
          foodDay: 230,
          attractions: 550,
          nightlife: 650,
          transport: 350,
        };

  function accommodationCostPerPerson() {
    if (accommodation === "וילה") {
      return Math.round((level.villaNight * nightsNum) / peopleNum);
    }

    if (accommodation === "דירה") {
      return Math.round((level.apartmentNight * nightsNum) / peopleNum);
    }

    if (accommodation === "הוסטל") {
      return level.hostelNight * nightsNum;
    }

    return level.hotelNight * nightsNum;
  }

  const stay = accommodationCostPerPerson();
  const food = level.foodDay * nightsNum;
  const total =
    level.flight +
    stay +
    food +
    level.attractions +
    level.nightlife +
    level.transport;

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-slate-900">
      <h4 className="text-2xl font-black text-slate-900">מחשבון עלויות</h4>

      <p className="mt-1 text-sm text-slate-500">
        הערכה לפי {nightsNum} לילות, {peopleNum} אנשים וסוג לינה:{" "}
        <b className="text-slate-700">{accommodation || "מלון"}</b>
      </p>

      <div className="mt-4 grid gap-3">
        <CostRow label="טיסה לאדם" value={level.flight} />
        <CostRow label="לינה לאדם" value={stay} />
        <CostRow label="אוכל לאדם" value={food} />
        <CostRow label="אטרקציות לאדם" value={level.attractions} />
        <CostRow label="בילויים לאדם" value={level.nightlife} />
        <CostRow label="תחבורה לאדם" value={level.transport} />

        <div className="mt-2 rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex justify-between text-xl">
            <span className="font-bold text-slate-900">סה״כ משוער לאדם</span>
            <span className="font-black text-blue-700">
              {total.toLocaleString()}₪
            </span>
          </div>

          <div className="mt-2 flex justify-between text-slate-600">
            <span>סה״כ משוער לקבוצה</span>
            <b>{(total * peopleNum).toLocaleString()}₪</b>
          </div>
        </div>
      </div>

      <p className="mt-4 rounded-xl bg-white p-3 text-xs text-slate-500">
        המחירים הם הערכה בלבד, לא מחירי אמת.
      </p>
    </section>
  );
}

function CostRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between rounded-xl border border-slate-100 bg-white p-3 text-slate-800">
      <span>{label}</span>
      <b>{value.toLocaleString()}₪</b>
    </div>
  );
}