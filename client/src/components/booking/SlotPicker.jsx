import { CalendarClock } from 'lucide-react';

/**
 * Slot grid — [{ slot: "09:00", available: true }, …]
 * Disables unavailable slots and highlights the selection.
 */
export default function SlotPicker({ slots, value, onChange }) {
  if (!slots.length) {
    return (
      <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
        <CalendarClock className="h-4 w-4" />
        Pick a date to see available slots.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
      {slots.map(({ slot, available }) => (
        <button
          key={slot}
          type="button"
          className={`rounded-xl border px-3 py-2.5 text-center text-sm font-semibold transition-colors ${value === slot
              ? 'border-transparent bg-blue-600 text-white shadow-sm'
              : 'border-slate-300 bg-white text-slate-700 hover:border-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-400'
            } ${!available ? 'cursor-not-allowed opacity-40 line-through' : ''}`}
          disabled={!available}
          onClick={() => onChange(slot)}
        >
          {slot}
        </button>
      ))}
    </div>
  );
}
