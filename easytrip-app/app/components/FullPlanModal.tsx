import { DestinationResult } from "../types/destination";

type Props = {
  destination: DestinationResult;
  onClose: () => void;
};

export default function FullPlanModal({ destination, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4">
      <div className="bg-white text-black rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
        <button onClick={onClose} className="mb-4 bg-gray-100 px-4 py-2 rounded-xl font-bold">
          סגור ✕
        </button>

        <img src={destination.image} alt={destination.name} className="w-full h-64 object-cover rounded-2xl mb-5" />

        <h2 className="text-4xl font-black mb-2">תכנון מלא ל{destination.name}</h2>

        <p className="text-gray-600 mb-5">
          {destination.country} · התאמה {destination.match}%
        </p>

        <div className="bg-yellow-50 p-4 rounded-2xl mb-4">
          <h3 className="font-bold text-xl mb-2">אטרקציות מומלצות</h3>
          <ul className="list-disc pr-5">
            {destination.attractions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="bg-green-50 p-4 rounded-2xl mb-4">
          <h3 className="font-bold text-xl mb-2">מסלול לפי ימים</h3>
          <ol className="list-decimal pr-5">
            {destination.dailyPlan.map((day, index) => (
              <li key={day}>יום {index + 1}: {day}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}