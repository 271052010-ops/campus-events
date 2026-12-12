import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import { api } from "../api";

export default function MyEvents() {
  const [tab, setTab] = useState("attending");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = tab === "attending" ? { attending: "true" } : { mine: "true" };
    api
      .getEvents(params)
      .then((data) => {
        setEvents(data);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <div>
      <div className="page-header">
        <h1>My Events</h1>
      </div>

      <div className="tabs">
        <button className={tab === "attending" ? "active" : ""}
          onClick={() => setTab("attending")}>
          Going
        </button>
        <button className={tab === "hosting" ? "active" : ""}
          onClick={() => setTab("hosting")}>
          Hosting
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : events.length === 0 ? (
        <div className="empty">
          {tab === "attending" ? (
            <p>You haven't RSVP'd to anything yet. <Link to="/">Browse events</Link></p>
          ) : (
            <p>You aren't hosting any events. <Link to="/events/new">Create one</Link></p>
          )}
        </div>
      ) : (
        <div className="grid">
          {events.map((ev) => <EventCard key={ev.id} event={ev} />)}
        </div>
      )}
    </div>
  );
}
