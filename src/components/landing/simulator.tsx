import { Apple, Carrot, Milk, Package, Thermometer } from "lucide-react";
import Image from "next/image";
import { History } from "../dashboard/temperature";
import { outOfRange } from "@/lib/domain";
const categories = [
  [
    Apple,
    "Fruit",
    "Cut tomatoes",
    "Read the cut fruit’s storage instructions.",
  ],
  [
    Carrot,
    "Vegetables",
    "Bagged salad",
    "Check the date on the salad bag and the instructions for opened packs.",
  ],
  [
    Milk,
    "Dairy",
    "Milk",
    "Check the carton for storage and after-opening instructions.",
  ],
  [
    Package,
    "Packaged",
    "Chilled orange segments",
    "Check the seal and the storage directions on the pack.",
  ],
] as const;
type Control = (value: number) => void;
export function Simulator({
  temp,
  days,
  food,
  limit,
  setTemp,
  setDays,
  setFood,
  setLimit,
}: {
  temp: number;
  days: number;
  food: number;
  limit: number;
  setTemp: Control;
  setDays: Control;
  setFood: Control;
  setLimit: Control;
}) {
  const outside = outOfRange(temp, 0, limit);
  return (
    <div className="lab">
      <div className="kicker">Interactive simulation</div>
      <h2>
        Test the <em>limits.</em>
      </h2>
      <div className="categories">
        {categories.map(([Glyph, label], i) => (
          <button
            key={label}
            aria-pressed={food === i}
            onClick={() => setFood(i)}
          >
            <Glyph size={21} />
            {label}
          </button>
        ))}
      </div>
      <div className="mini-unit" aria-hidden="true">
        <Image alt="" src="/fridge.webp" width={120} height={120} />
        <i
          style={{
            top: [25, 41, 57, 73][food] + "%",
            borderColor: outside ? "#ad4035" : "#087755",
          }}
        />
        <strong>{temp.toFixed(1)}°C</strong>
      </div>
      <p>
        <b>{categories[food][2]}.</b> {categories[food][3]}
      </p>
      <label>
        Storage temperature <span>{temp.toFixed(1)} °C</span>
        <input
          aria-label="Storage temperature"
          type="range"
          min="-2"
          max="12"
          step=".1"
          value={temp}
          onChange={(e) => setTemp(+e.target.value)}
        />
      </label>
      <label>
        Days in storage{" "}
        <span>
          {days} {days === 1 ? "day" : "days"}
        </span>
        <input
          aria-label="Days in storage"
          type="range"
          min="0"
          max="6"
          value={days}
          onChange={(e) => setDays(+e.target.value)}
        />
      </label>
      <div className="flex items-center gap-2 justify-between">
        <label htmlFor="ceiling">
          <Thermometer size={17} /> Upper alert limit
        </label>
        <select
          id="ceiling"
          value={limit}
          onChange={(e) => setLimit(+e.target.value)}
        >
          {[1, 2, 3, 4, 5].map((v) => (
            <option key={v} value={v}>
              {v} °C
            </option>
          ))}
        </select>
      </div>
      <div className="demo-chart" data-spotlight="">
        <History
            key={`${temp}:${limit}`}
          points={[3.2, 2.9, 3.5, 4.4, 3.6, 2.8, 3.4, 3.1, temp].map(
            (value, i) => ({ value, label: i === 8 ? "Now" : 8 - i + "h ago" }),
          )}
          min={0}
          max={limit}
        />
      </div>
      <div
        role="status"
        className={outside || days > 3 ? "alert-note" : "lab-note"}
      >
        {outside ? "Temperature alert" : "Latest reading within range"} ·{" "}
        {days > 3
          ? "Past sample use-by date"
          : days === 3
            ? "Use by today"
            : 3 - days + " day" + (days === 2 ? "" : "s") + " to sample use-by"}
      </div>
      <p className="disclosure">
        Simulated readings and a fictional label dated day 3. This cannot
        establish freshness or safety. Follow the actual label, your safety plan
        and{" "}
        <a
          href="https://www.food.gov.uk/safety-hygiene/chilling"
          target="_blank"
          rel="noreferrer"
        >
          chilling guidance
        </a>
        .
      </p>
    </div>
  );
}
