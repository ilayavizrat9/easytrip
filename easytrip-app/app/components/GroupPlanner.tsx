"use client";

import { useMemo, useState } from "react";
import { destinations } from "../data/destinations";
import { DestinationResult } from "../types/destination";

type Friend = {
  name: string;
  budget: number;
  beaches: number;
  nightlife: number;
  food: number;
  shopping: number;
  attractions: number;
  price: number;
};

const defaultFriend: Friend = {
  name: "חבר 1",
  budget: 4500,
  beaches: 5,
  nightlife: 5,
  food: 5,
  shopping: 5,
  attractions: 5,
  price: 5,
};

export default function GroupPlanner() {
  const [groupName, setGroupName] = useState("טיול קיץ 2026");
  const [friends, setFriends] = useState<Friend[]>([defaultFriend]);
  const [results, setResults] = useState<DestinationResult[]>([]);

  const averages = useMemo(() => {
    return {
      budget: average("budget"),
      beaches: average("beaches"),
      nightlife: average("nightlife"),
      food: average("food"),
      shopping: average("shopping"),
      attractions: average("attractions"),
      price: average("price"),
    };
  }, [friends]);

  function average(field: keyof Omit<Friend, "name">) {
    return (
      friends.reduce((sum, friend) => sum + Number(friend[field]), 0) /
      friends.length
    );
  }

  function updateFriend(index: number, field: keyof Friend, value: string) {
    const updated = [...friends];

    updated[index] = {
      ...updated[index],
      [field]: field === "name" ? value : Number(value),
    } as Friend;

    setFriends(updated);
  }

  function addFriend() {
    setFriends([
      ...friends,
      {
        ...defaultFriend,
        name: `חבר ${friends.length + 1}`,
      },
    ]);
  }

  function removeFriend(index: number) {
    setFriends(friends.filter((_, i) => i !== index));
  }

  function calculateGroupMatch() {
    const scored: DestinationResult[] = destinations.map((dest) => {
      const diff =
        Math.abs(dest.scores.beaches - averages.beaches) +
        Math.abs(dest.scores.nightlife - averages.nightlife) +
        Math.abs(dest.scores.food - averages.food) +
        Math.abs(dest.scores.shopping - averages.shopping) +
        Math.abs(dest.scores.attractions - averages.attractions) +
        Math.abs(dest.scores.price - averages.price);

      const budgetBonus =
        averages.budget <= 3500 && dest.budget === "נמוך"
          ? 12
          : averages.budget > 3500 &&
            averages.budget <= 6000 &&
            dest.budget === "בינוני"
          ? 12
          : averages.budget > 6000 && dest.budget === "גבוה"
          ? 12
          : 0;

      const match = Math.min(98, Math.max(35, Math.round(100 - diff * 4 + budgetBonus)));

      const reasons = buildReasons(dest, averages);

      return {
        ...dest,
        match,
        reasons,
      };
    });

    setResults(scored.sort((a, b) => b.match - a.match).slice(0, 3));
  }

  function buildReasons(dest: any, avg: typeof averages) {
    const reasons: string[] = [];

    if (dest.scores.beaches >= avg.beaches) reasons.push("מתאים לרמת החופים שהחבורה רוצה");
    if (dest.scores.nightlife >= avg.nightlife) reasons.push("מתאים לחיי לילה ומסיבות");
    if (dest.scores.food >= avg.food) reasons.push("מתאים לחובבי אוכל ומסעדות");
    if (dest.scores.price >= avg.price) reasons.push("מתאים לרצון לשמור על מחיר משתלם");
    if (dest.scores.attractions >= avg.attractions) reasons.push("יש מספיק אטרקציות לחבורה");

    if (reasons.length === 0) reasons.push("יעד מאוזן שיכול להתאים לחבורה");

    return reasons.slice(0, 4);
  }

  function getBiggestDisagreement() {
    const fields: { key: keyof Omit<Friend, "name" | "budget">; label: string }[] = [
      { key: "beaches", label: "חופים" },
      { key: "nightlife", label: "מסיבות" },
      { key: "food", label: "אוכל" },
      { key: "shopping", label: "שופינג" },
      { key: "attractions", label: "אטרקציות" },
      { key: "price", label: "מחיר" },
    ];

    const gaps = fields.map((field) => {
      const values = friends.map((friend) => friend[field.key]);
      return {
        label: field.label,
        gap: Math.max(...values) - Math.min(...values),
      };
    });

    return gaps.sort((a, b) => b.gap - a.gap)[0];
  }

  const disagreement = getBiggestDisagreement();

  return (
    <div className="bg-white text-black rounded-3xl shadow-2xl p-7 mt-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-6">
        <div>
          <p className="text-purple-700 font-bold mb-1">פיצ׳ר ייחודי</p>
          <h2 className="text-4xl font-black">מצב חבורה 👥</h2>
          <p className="text-gray-600 mt-2">
            כל חבר מדרג מה חשוב לו, ו־EasyTrip מוצא יעד שמתאים לכולם.
          </p>
        </div>

        <input
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          className="border p-3 rounded-2xl"
          placeholder="שם החבורה"
        />
      </div>

      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat title="מספר חברים" value={friends.length.toString()} />
        <Stat title="תקציב ממוצע" value={`${Math.round(averages.budget)}₪`} />
        <Stat title="הכי חשוב לחבורה" value={topPreference(averages)} />
        <Stat title="הכי הרבה ויכוח" value={disagreement.label} />
      </div>

      <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4 mb-6">
        <h3 className="font-bold text-xl mb-2">סיכום החבורה</h3>
        <p>
          ב־{groupName}, החבורה הכי מחפשת <b>{topPreference(averages)}</b>.
          הפער הכי גדול בין החברים הוא בנושא <b>{disagreement.label}</b>.
        </p>
      </div>

      <div className="grid gap-5">
        {friends.map((friend, index) => (
          <div key={index} className="border rounded-3xl p-5 bg-gray-50">
            <div className="flex flex-col md:flex-row gap-3 mb-5">
              <input
                value={friend.name}
                onChange={(e) => updateFriend(index, "name", e.target.value)}
                className="border p-3 rounded-xl flex-1"
                placeholder="שם החבר"
              />

              <input
                type="number"
                value={friend.budget}
                onChange={(e) => updateFriend(index, "budget", e.target.value)}
                className="border p-3 rounded-xl"
                placeholder="תקציב"
              />

              {friends.length > 1 && (
                <button
                  onClick={() => removeFriend(index)}
                  className="bg-red-100 text-red-700 px-4 rounded-xl font-bold"
                >
                  מחק
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Slider label="חופים" value={friend.beaches} onChange={(v) => updateFriend(index, "beaches", v)} />
              <Slider label="מסיבות" value={friend.nightlife} onChange={(v) => updateFriend(index, "nightlife", v)} />
              <Slider label="אוכל" value={friend.food} onChange={(v) => updateFriend(index, "food", v)} />
              <Slider label="שופינג" value={friend.shopping} onChange={(v) => updateFriend(index, "shopping", v)} />
              <Slider label="אטרקציות" value={friend.attractions} onChange={(v) => updateFriend(index, "attractions", v)} />
              <Slider label="מחיר משתלם" value={friend.price} onChange={(v) => updateFriend(index, "price", v)} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-3 mt-6">
        <button onClick={addFriend} className="border px-5 py-4 rounded-2xl font-bold flex-1">
          הוסף חבר
        </button>

        <button
          onClick={calculateGroupMatch}
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-4 rounded-2xl font-bold flex-1"
        >
          מצא יעד לחבורה
        </button>
      </div>

      {results.length > 0 && (
        <div className="mt-8 grid gap-5">
          <h3 className="text-3xl font-black">היעדים הכי מתאימים לחבורה</h3>

          {results.map((dest, index) => (
            <div key={dest.name} className="border rounded-3xl overflow-hidden bg-white shadow">
              <img src={dest.image} alt={dest.name} className="w-full h-56 object-cover" />

              <div className="p-5">
                <div className="flex justify-between gap-4">
                  <div>
                    <h4 className="text-3xl font-black">
                      {index + 1}. {dest.name}, {dest.country}
                    </h4>
                    <p className="text-gray-600">אזורים מומלצים: {dest.areas.join(", ")}</p>
                  </div>

                  <div className="text-left">
                    <p className="text-4xl font-black text-purple-600">{dest.match}%</p>
                    <p className="text-gray-500 text-sm">התאמה לחבורה</p>
                  </div>
                </div>

                <div className="mt-5 grid md:grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-2xl">
                    <h5 className="font-bold mb-2">למה זה מתאים?</h5>
                    <ul className="list-disc pr-5">
                      {dest.reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-yellow-50 p-4 rounded-2xl">
                    <h5 className="font-bold mb-2">המלצה פרקטית</h5>
                    <p>
                      אם אתם {friends.length} חברים, כדאי לבדוק קודם{" "}
                      {friends.length >= 5 ? "וילה או דירה גדולה" : "מלון או דירה"} באזור{" "}
                      {dest.areas[0]}.
                    </p>
                  </div>
                </div>

                <div className="mt-5 bg-purple-50 p-4 rounded-2xl">
                  <h5 className="font-bold mb-2">נקודה לשיחה בחבורה</h5>
                  <p>
                    הפער הכי גדול אצלכם הוא ב־{disagreement.label}. לפני שסוגרים, כדאי שתחליטו אם זה באמת קריטי לטיול.
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function topPreference(avg: {
  beaches: number;
  nightlife: number;
  food: number;
  shopping: number;
  attractions: number;
  price: number;
}) {
  const items = [
    { label: "חופים", value: avg.beaches },
    { label: "מסיבות", value: avg.nightlife },
    { label: "אוכל", value: avg.food },
    { label: "שופינג", value: avg.shopping },
    { label: "אטרקציות", value: avg.attractions },
    { label: "מחיר משתלם", value: avg.price },
  ];

  return items.sort((a, b) => b.value - a.value)[0].label;
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-gray-50 border p-4 rounded-2xl">
      <p className="text-gray-500 text-sm">{title}</p>
      <p className="text-2xl font-black">{value}</p>
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <div className="flex justify-between mb-1">
        <span className="font-bold">{label}</span>
        <span>{value}/10</span>
      </div>

      <input
        type="range"
        min="0"
        max="10"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full"
      />
    </label>
  );
}