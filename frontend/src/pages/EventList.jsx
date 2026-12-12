import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { api } from "../api";
import { CATEGORIES } from "../utils";

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // small delay so we don't hit the API on every keystroke
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getEvents({ search, category })
        .then((data) => {
          setEvents(data);
          setError("");
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <div>
      <div className="page-header">
        <h1>Upcoming Events</h1>
        <p className="muted">Find something to do this week.</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by title, place..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="empty">
          <p>No events found.</p>
        </div>
      ) : (
        <div className="grid">
          {events.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </div>
  );
}
