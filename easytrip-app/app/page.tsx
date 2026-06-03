"use client";

import { useState } from "react";
import { destinations } from "./data/destinations";
import { Budget, Destination, DestinationResult } from "./types/destination";
import DestinationCard from "./components/DestinationCard";
import FullPlanModal from "./components/FullPlanModal";
import CompareBox from "./components/CompareBox";
import GroupPlanner from "./components/GroupPlanner";

const goals = [
  "חופים",
  "מסיבות",
  "שופינג",
  "אוכל",
  "טבע",
  "אטרקציות",
  "היסטוריה",
  "רומנטי",
  "משפחות",
  "זול",
  "עיר",
  "חיי לילה",
];

type Tab = "results" | "ai" | "chat" | "compare";

type ChatMessage = {
  role: "user" | "ai";
  text: string;
};

export default function Home() {
  const [step, setStep] = useState(1);
  const [activeTab, setActiveTab] = useState<Tab>("results");

  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [results, setResults] = useState<DestinationResult[]>([]);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [selectedDestination, setSelectedDestination] =
    useState<DestinationResult | null>(null);

  const [error, setError] = useState("");

  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const [form, setForm] = useState({
    people: "",
    peopleCustom: "",
    maxBudget: "",
    nights: "",
    nightsCustom: "",
    month: "",
    groupType: "",
    accommodation: "",
    pace: "",
    nearSea: false,
    nearCenter: false,
  });

  const inputClass =
    "w-full rounded-2xl border border-slate-300 bg-white px-4 py-4 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

  const selectClass =
    "w-full rounded-2xl border border-slate-300 bg-white px-4 py-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

  const optionClass = "bg-white text-slate-900";

  function updateForm(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setForm({ ...form, [name]: checked });
      return;
    }

    setForm({ ...form, [name]: value });
  }

  function isPositiveNumber(value: string) {
    return /^[1-9][0-9]*$/.test(value);
  }

  function getPeopleValue() {
    return form.people === "אחר" ? form.peopleCustom : form.people;
  }

  function getNightsValue() {
    return form.nights === "אחר" ? form.nightsCustom : form.nights;
  }

  function validateStep1() {
    if (!form.people || !form.nights || !form.month || !form.groupType) {
      return "חובה למלא את כל השדות לפני שממשיכים.";
    }

    if (form.people === "אחר" && !isPositiveNumber(form.peopleCustom)) {
      return "מספר האנשים שהוזן אינו תקין. יש להזין מספרים בלבד.";
    }

    if (form.nights === "אחר" && !isPositiveNumber(form.nightsCustom)) {
      return "מספר הלילות שהוזן אינו תקין. יש להזין מספרים בלבד.";
    }

    return "";
  }

  function validateStep2() {
    if (selectedGoals.length === 0) {
      return "בחר לפחות מטרה אחת לטיול.";
    }

    return "";
  }

  function validateStep3() {
    if (!form.maxBudget || !form.accommodation || !form.pace) {
      return "חובה למלא תקציב, סוג לינה וקצב טיול.";
    }

    if (!isPositiveNumber(form.maxBudget)) {
      return "התקציב שהוזן אינו תקין. יש להזין מספרים בלבד.";
    }

    return "";
  }

  function goToStep2() {
    const validationError = validateStep1();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setStep(2);
  }

  function goToStep3() {
    const validationError = validateStep2();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setStep(3);
  }

  function submitTrip() {
    const validationError = validateStep3();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    buildTrip();
  }

  function toggleGoal(goal: string) {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  function budgetLevel(): Budget {
    const budget = Number(form.maxBudget);
    if (budget <= 3500) return "נמוך";
    if (budget <= 6000) return "בינוני";
    return "גבוה";
  }

  function generateAISummary(dest: Destination, match: number) {
    return `${dest.name} קיבל ${match}% התאמה כי הוא מתאים לסגנון הטיול שבחרתם, לרמת התקציב ולאזורי העניין שסימנתם. כדאי לבדוק לינה באזור ${dest.areas[0]} ולוודא שהמיקום מתאים למה שחשוב לכם בטיול.`;
  }

  function buildTrip() {
    const wantedBudget = budgetLevel();

    const scored: DestinationResult[] = destinations.map((dest) => {
      let score = 0;
      const reasons: string[] = [];

      selectedGoals.forEach((goal) => {
        if (dest.tags.includes(goal)) {
          score += 12;
          reasons.push(`מתאים ל${goal}`);
        }
      });

      if (dest.tags.includes(form.groupType)) {
        score += 14;
        reasons.push(`מתאים ל${form.groupType}`);
      }

      if (dest.budget === wantedBudget) {
        score += 14;
        reasons.push("מתאים לתקציב");
      }

      if (form.nearSea && dest.tags.includes("חופים")) {
        score += 8;
        reasons.push("מתאים לקרבה לים");
      }

      if (form.nearCenter && dest.tags.includes("עיר")) {
        score += 8;
        reasons.push("מתאים למרכז העיר");
      }

      const match = Math.min(98, Math.max(42, score + 35));

      return {
        ...dest,
        match,
        reasons,
        aiSummary: generateAISummary(dest, match),
      };
    });

    setResults(scored.sort((a, b) => b.match - a.match).slice(0, 3));
    setStep(4);
    setActiveTab("results");
    setCompareList([]);
    setAiText("");
    setChatMessages([]);
  }

  function toggleCompare(destinationName: string) {
    if (compareList.includes(destinationName)) {
      setCompareList(compareList.filter((item) => item !== destinationName));
      return;
    }

    if (compareList.length < 2) {
      setCompareList([...compareList, destinationName]);
    }
  }

  async function generateAIPlan() {
    setAiLoading(true);
    setAiText("");

    try {
      const res = await fetch("/api/ai-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          form: {
            ...form,
            people: getPeopleValue(),
            nights: getNightsValue(),
          },
          selectedGoals,
          results: results.map((dest) => ({
            name: dest.name,
            country: dest.country,
            match: dest.match,
            areas: dest.areas,
            attractions: dest.attractions,
            budget: dest.budget,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAiText("הייתה בעיה ביצירת תכנון AI.");
        return;
      }

      setAiText(data.text);
    } catch {
      setAiText("הייתה בעיה בחיבור ל־AI.");
    } finally {
      setAiLoading(false);
    }
  }

  async function sendChatMessage() {
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = {
      role: "user",
      text: chatInput,
    };

    const updatedMessages = [...chatMessages, userMessage];

    setChatMessages(updatedMessages);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.text,
          history: updatedMessages,
          form: {
            ...form,
            people: getPeopleValue(),
            nights: getNightsValue(),
          },
          selectedGoals,
          results: results.map((dest) => ({
            name: dest.name,
            country: dest.country,
            match: dest.match,
            areas: dest.areas,
            attractions: dest.attractions,
            budget: dest.budget,
          })),
        }),
      });

      const data = await res.json();

      setChatMessages([
        ...updatedMessages,
        {
          role: "ai",
          text: data.text || "לא הצלחתי לענות כרגע.",
        },
      ]);
    } catch {
      setChatMessages([
        ...updatedMessages,
        {
          role: "ai",
          text: "הייתה בעיה בחיבור ל־AI.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  function shareToWhatsApp() {
    if (results.length === 0) return;

    const message = `מצאתי ב-EasyTrip את היעדים שהכי מתאימים לנו:\n\n${results
      .map(
        (dest, index) =>
          `${index + 1}. ${dest.name}, ${dest.country} - ${dest.match}% התאמה`
      )
      .join("\n")}\n\nנראה לי שכדאי לבדוק את זה ✈️`;

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  }

  function TabButton({ tab, label }: { tab: Tab; label: string }) {
    return (
      <button
        onClick={() => setActiveTab(tab)}
        className={`rounded-2xl px-5 py-3 font-bold transition ${
          activeTab === tab
            ? "bg-blue-600 text-white"
            : "bg-slate-100 text-slate-800 hover:bg-slate-200"
        }`}
      >
        {label}
      </button>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto max-w-6xl px-6 py-8">
        <header className="mb-10 flex items-center justify-between rounded-3xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
          <div className="text-2xl font-black text-slate-950">
            EasyTrip ✈️
          </div>

          <nav className="hidden gap-6 text-sm font-semibold text-slate-600 md:flex">
            <span>מציאת יעד</span>
            <span>מצב חבורה</span>
            <span>השוואת יעדים</span>
            <span>עלויות</span>
          </nav>

          <button
            onClick={() => {
              setStep(1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded-full bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
          >
            התחל עכשיו
          </button>
        </header>

        <div className="mb-12 rounded-[2rem] bg-slate-950 px-6 py-16 text-center text-white shadow-2xl">
          <div className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-5 py-2 text-blue-100">
            מתכנן טיולים חכם בהתאמה אישית
          </div>

          <h1 className="mb-5 text-5xl font-black leading-tight text-white md:text-6xl">
            מצא את היעד שהכי מתאים לך
          </h1>

          <p className="mx-auto max-w-2xl text-xl leading-relaxed text-slate-300">
            EasyTrip עוזר לבחור יעד, להשוות בין אפשרויות, לחשב עלויות ולבנות
            תכנון שמתאים לך או לחבורה שלך.
          </p>
        </div>

        <div className="mb-6 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-3 rounded-full bg-blue-600 transition-all"
            style={{ width: `${step * 25}%` }}
          />
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 text-slate-900 shadow-xl">
          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 font-bold text-red-700">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-6">
              <div>
                <p className="mb-2 text-sm font-bold text-blue-600">
                  שלב 1 מתוך 3
                </p>
                <h2 className="text-3xl font-black text-slate-950">
                  מי טס?
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <select
                  name="people"
                  value={form.people}
                  onChange={updateForm}
                  className={selectClass}
                >
                  <option className={optionClass} value="">
                    כמה אנשים טסים?
                  </option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <option key={num} className={optionClass} value={num}>
                      {num}
                    </option>
                  ))}
                  <option className={optionClass} value="אחר">
                    אחר
                  </option>
                </select>

                {form.people === "אחר" && (
                  <input
                    name="peopleCustom"
                    value={form.peopleCustom}
                    onChange={updateForm}
                    className={inputClass}
                    placeholder="הזן מספר אנשים"
                  />
                )}

                <select
                  name="nights"
                  value={form.nights}
                  onChange={updateForm}
                  className={selectClass}
                >
                  <option className={optionClass} value="">
                    כמה לילות?
                  </option>
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <option key={num} className={optionClass} value={num}>
                      {num} {num === 1 ? "לילה" : "לילות"}
                    </option>
                  ))}
                  <option className={optionClass} value="7">
                    שבוע
                  </option>
                  <option className={optionClass} value="10">
                    10 לילות
                  </option>
                  <option className={optionClass} value="אחר">
                    אחר
                  </option>
                </select>

                {form.nights === "אחר" && (
                  <input
                    name="nightsCustom"
                    value={form.nightsCustom}
                    onChange={updateForm}
                    className={inputClass}
                    placeholder="הזן מספר לילות"
                  />
                )}

                <select
                  name="month"
                  value={form.month}
                  onChange={updateForm}
                  className={selectClass}
                >
                  <option className={optionClass} value="">
                    חודש טיסה
                  </option>
                  {[
                    "ינואר",
                    "פברואר",
                    "מרץ",
                    "אפריל",
                    "מאי",
                    "יוני",
                    "יולי",
                    "אוגוסט",
                    "ספטמבר",
                    "אוקטובר",
                    "נובמבר",
                    "דצמבר",
                  ].map((month) => (
                    <option key={month} className={optionClass} value={month}>
                      {month}
                    </option>
                  ))}
                </select>

                <select
                  name="groupType"
                  value={form.groupType}
                  onChange={updateForm}
                  className={selectClass}
                >
                  <option className={optionClass} value="">
                    סוג קבוצה
                  </option>
                  <option className={optionClass} value="צעירים">
                    צעירים
                  </option>
                  <option className={optionClass} value="חברים">
                    חברים
                  </option>
                  <option className={optionClass} value="זוגות">
                    זוגות
                  </option>
                  <option className={optionClass} value="משפחות">
                    משפחות
                  </option>
                </select>
              </div>

              <button
                onClick={goToStep2}
                className="rounded-2xl bg-blue-600 p-4 font-bold text-white transition hover:bg-blue-700"
              >
                המשך
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-6">
              <div>
                <p className="mb-2 text-sm font-bold text-blue-600">
                  שלב 2 מתוך 3
                </p>
                <h2 className="text-3xl font-black text-slate-950">
                  מה חשוב בטיול?
                </h2>
              </div>

              <div className="flex flex-wrap gap-3">
                {goals.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => toggleGoal(goal)}
                    className={`rounded-full border px-5 py-3 font-bold transition ${
                      selectedGoals.includes(goal)
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 font-semibold text-slate-900">
                  <input
                    type="checkbox"
                    name="nearSea"
                    checked={form.nearSea}
                    onChange={updateForm}
                  />
                  חשוב להיות קרוב לים
                </label>

                <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 font-semibold text-slate-900">
                  <input
                    type="checkbox"
                    name="nearCenter"
                    checked={form.nearCenter}
                    onChange={updateForm}
                  />
                  חשוב להיות במרכז העיר
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setError("");
                    setStep(1);
                  }}
                  className="flex-1 rounded-2xl border border-slate-300 bg-white p-4 font-bold text-slate-800 transition hover:bg-slate-100"
                >
                  חזור
                </button>

                <button
                  onClick={goToStep3}
                  className="flex-1 rounded-2xl bg-blue-600 p-4 font-bold text-white transition hover:bg-blue-700"
                >
                  המשך
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-6">
              <div>
                <p className="mb-2 text-sm font-bold text-blue-600">
                  שלב 3 מתוך 3
                </p>
                <h2 className="text-3xl font-black text-slate-950">
                  תקציב ולינה
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <input
                  name="maxBudget"
                  value={form.maxBudget}
                  onChange={updateForm}
                  className={inputClass}
                  placeholder="תקציב מקסימלי לאדם"
                />

                <select
                  name="accommodation"
                  value={form.accommodation}
                  onChange={updateForm}
                  className={selectClass}
                >
                  <option className={optionClass} value="">
                    סוג לינה
                  </option>
                  <option className={optionClass} value="מלון">
                    מלון
                  </option>
                  <option className={optionClass} value="וילה">
                    וילה
                  </option>
                  <option className={optionClass} value="דירה">
                    דירה
                  </option>
                  <option className={optionClass} value="הוסטל">
                    הוסטל
                  </option>
                </select>

                <select
                  name="pace"
                  value={form.pace}
                  onChange={updateForm}
                  className={selectClass}
                >
                  <option className={optionClass} value="">
                    קצב טיול
                  </option>
                  <option className={optionClass} value="רגוע">
                    רגוע
                  </option>
                  <option className={optionClass} value="מאוזן">
                    מאוזן
                  </option>
                  <option className={optionClass} value="אינטנסיבי">
                    אינטנסיבי
                  </option>
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setError("");
                    setStep(2);
                  }}
                  className="flex-1 rounded-2xl border border-slate-300 bg-white p-4 font-bold text-slate-800 transition hover:bg-slate-100"
                >
                  חזור
                </button>

                <button
                  onClick={submitTrip}
                  className="flex-1 rounded-2xl bg-blue-600 p-4 font-bold text-white transition hover:bg-blue-700"
                >
                  מצא לי יעדים
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="mb-2 text-sm font-bold text-blue-600">
                    התוצאות שלך
                  </p>
                  <h2 className="text-3xl font-black text-slate-950">
                    היעדים שהכי מתאימים לך
                  </h2>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={shareToWhatsApp}
                    className="rounded-2xl bg-green-600 px-5 py-3 font-bold text-white transition hover:bg-green-700"
                  >
                    שתף בוואטסאפ
                  </button>

                  <button
                    onClick={() => {
                      setError("");
                      setStep(1);
                      setResults([]);
                      setCompareList([]);
                    }}
                    className="rounded-2xl border border-slate-300 bg-white px-5 py-3 font-bold text-slate-800 transition hover:bg-slate-100"
                  >
                    חיפוש חדש
                  </button>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap gap-3">
                <TabButton tab="results" label="תוצאות" />
                <TabButton tab="ai" label="תכנון AI" />
                <TabButton tab="chat" label="צ׳אט AI" />
                <TabButton tab="compare" label="השוואה" />
              </div>

              {compareList.length > 0 && activeTab !== "compare" && (
                <div className="mb-6 rounded-2xl border border-purple-200 bg-purple-50 p-4 text-slate-900">
                  <h3 className="mb-2 text-xl font-black text-purple-900">
                    יעדים להשוואה
                  </h3>
                  <p className="font-semibold">{compareList.join(" VS ")}</p>
                </div>
              )}

              {activeTab === "results" && (
                <div className="grid gap-6">
                  {results.map((dest) => (
                    <DestinationCard
                      key={dest.name}
                      dest={dest}
                      onOpenPlan={setSelectedDestination}
                      onToggleCompare={toggleCompare}
                      isCompared={compareList.includes(dest.name)}
                      nights={getNightsValue()}
                      people={getPeopleValue()}
                      accommodation={form.accommodation}
                    />
                  ))}
                </div>
              )}

              {activeTab === "ai" && (
                <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white">
                      🤖
                    </div>

                    <div>
                      <h3 className="text-2xl font-black text-slate-950">
                        תכנון AI אישי
                      </h3>
                      <p className="text-sm text-slate-500">
                        המלצה לפי ההעדפות והיעדים שנבחרו
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={generateAIPlan}
                    className="mb-5 rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
                  >
                    {aiLoading ? "בונה תכנון..." : "בנה לי תכנון AI"}
                  </button>

                  {aiText ? (
                    <div className="whitespace-pre-wrap rounded-2xl bg-slate-50 p-5 leading-8 text-slate-700">
                      {aiText}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-slate-50 p-5 text-slate-500">
                      לחץ על הכפתור כדי לקבל תכנון אישי מה־AI.
                    </div>
                  )}
                </section>
              )}

              {activeTab === "chat" && (
                <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg">
                  <div className="mb-5">
                    <h3 className="text-2xl font-black text-slate-950">
                      צ׳אט AI
                    </h3>
                    <p className="text-sm text-slate-500">
                      שאל שאלות על היעדים, התקציב, אזורי הלינה או המסלול.
                    </p>
                  </div>

                  <div className="mb-5 grid max-h-[420px] gap-3 overflow-y-auto rounded-2xl bg-slate-50 p-4">
                    {chatMessages.length === 0 && (
                      <div className="text-slate-500">
                        לדוגמה: "איזה יעד הכי מתאים לחבורה צעירה?"
                      </div>
                    )}

                    {chatMessages.map((message, index) => (
                      <div
                        key={index}
                        className={`max-w-[85%] rounded-2xl p-4 leading-7 ${
                          message.role === "user"
                            ? "mr-auto bg-blue-600 text-white"
                            : "ml-auto bg-white text-slate-700 border border-slate-200"
                        }`}
                      >
                        {message.text}
                      </div>
                    ))}

                    {chatLoading && (
                      <div className="ml-auto max-w-[85%] rounded-2xl border border-slate-200 bg-white p-4 text-slate-500">
                        חושב...
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          sendChatMessage();
                        }
                      }}
                      className={inputClass}
                      placeholder="כתוב שאלה ל־AI..."
                    />

                    <button
                      onClick={sendChatMessage}
                      className="rounded-2xl bg-blue-600 px-6 py-3 font-bold text-white transition hover:bg-blue-700"
                    >
                      שלח
                    </button>
                  </div>
                </section>
              )}

              {activeTab === "compare" && (
                <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg">
                  <h3 className="mb-4 text-2xl font-black text-slate-950">
                    השוואת יעדים
                  </h3>

                  {compareList.length < 2 && (
                    <div className="rounded-2xl bg-slate-50 p-5 text-slate-500">
                      עבור לטאב התוצאות ובחר שני יעדים להשוואה.
                    </div>
                  )}

                  <CompareBox results={results} compareList={compareList} />
                </section>
              )}
            </div>
          )}
        </div>

        <GroupPlanner />
      </section>

      {selectedDestination && (
        <FullPlanModal
          destination={selectedDestination}
          onClose={() => setSelectedDestination(null)}
        />
      )}
    </main>
  );
}