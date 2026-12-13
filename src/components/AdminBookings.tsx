import { useCallback, useEffect, useState } from "react";

interface Booking {
  id: string;
  startAt: string;
  name: string;
  email: string;
  phone: string;
  channel: "phone" | "video";
  topic: string;
}

const fmt = new Intl.DateTimeFormat("cs-CZ", {
  timeZone: "Europe/Prague", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit",
});

/** Upcoming 15-minute calls booked on /rezervace, with a cancel button that frees the slot. */
export function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const token = localStorage.getItem("adminToken");

  const fetchBookings = useCallback(
    () =>
      fetch("/api/admin/bookings", { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((r) => setBookings(r.success ? r.data : []))
        .catch(() => setBookings([])),
    [token],
  );

  useEffect(() => void fetchBookings(), [fetchBookings]);

  const cancel = async (b: Booking) => {
    if (!window.confirm(`Zrušit hovor s ${b.name} (${fmt.format(new Date(b.startAt))})? Termín se znovu uvolní. Klientovi napište sami.`)) return;
    await fetch(`/api/admin/bookings/${b.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    fetchBookings();
  };

  return (
    <div className="mb-8 bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-bold text-gray-900">Rezervované hovory</h2>
      {!bookings ? (
        <p className="mt-3 text-sm text-gray-500">Načítám</p>
      ) : !bookings.length ? (
        <p className="mt-3 text-sm text-gray-500">Žádné nadcházející hovory.</p>
      ) : (
        <ul className="mt-3 divide-y divide-gray-100">
          {bookings.map((b) => (
            <li key={b.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-medium text-gray-900">
                  {fmt.format(new Date(b.startAt))} · {b.name} · {b.channel === "video" ? "video" : "telefon"}
                </p>
                <p className="text-gray-600">
                  <a href={`tel:${b.phone}`} className="underline">{b.phone}</a> ·{" "}
                  <a href={`mailto:${b.email}`} className="underline">{b.email}</a>
                </p>
                {b.topic && <p className="mt-1 text-gray-600">{b.topic}</p>}
              </div>
              <button onClick={() => cancel(b)} className="rounded-lg border border-red-200 px-3 py-1.5 text-red-600 hover:bg-red-50">
                Zrušit
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
