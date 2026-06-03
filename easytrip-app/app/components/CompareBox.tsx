import { DestinationResult } from "../types/destination";

type Props = {
  results: DestinationResult[];
  compareList: string[];
};

export default function CompareBox({ results, compareList }: Props) {
  if (compareList.length !== 2) return null;

  const first = results.find((d) => d.name === compareList[0]);
  const second = results.find((d) => d.name === compareList[1]);

  if (!first || !second) return null;

  const rows = [
    ["התאמה", first.match, second.match],
    ["חופים", first.scores.beaches, second.scores.beaches],
    ["מסיבות", first.scores.nightlife, second.scores.nightlife],
    ["אוכל", first.scores.food, second.scores.food],
    ["משפחות", first.scores.family, second.scores.family],
    ["שופינג", first.scores.shopping, second.scores.shopping],
    ["מחיר", first.scores.price, second.scores.price],
    ["אטרקציות", first.scores.attractions, second.scores.attractions],
  ];

  return (
    <div className="mb-8 bg-purple-50 border-2 border-purple-200 rounded-3xl p-6">
      <h3 className="text-2xl font-black text-purple-700 mb-4">
        {first.name} VS {second.name}
      </h3>

      <table className="w-full text-sm">
        <thead>
          <tr className="bg-white">
            <th className="p-3 text-right">קטגוריה</th>
            <th className="p-3">{first.name}</th>
            <th className="p-3">{second.name}</th>
            <th className="p-3">מנצח</th>
          </tr>
        </thead>

        <tbody>
          {rows.map(([label, firstValue, secondValue]) => {
            const winner =
              Number(firstValue) > Number(secondValue)
                ? first.name
                : Number(secondValue) > Number(firstValue)
                ? second.name
                : "תיקו";

            return (
              <tr key={String(label)} className="border-t">
                <td className="p-3 font-bold">{label}</td>
                <td className="p-3 text-center">{firstValue}</td>
                <td className="p-3 text-center">{secondValue}</td>
                <td className="p-3 text-center font-bold text-purple-700">{winner}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}