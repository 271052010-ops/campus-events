import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { formatDate } from "../utils";

export default function EventDetail() {
  const { id } = useParams();
  const { username } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .getEvent(id)
      .then(setEvent)
      .catch((err) =>
        setError(err.status === 404 ? "This event doesn't exist." : err.message)
      );
  }, [id]);

  async function toggleRsvp() {
    if (!username) {
      navigate("/login", { state: { from: `/events/${id}` } });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const updated = event.is_attending
        ? await api.cancelRsvp(id)
        : await api.rsvp(id);
      setEvent(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this event? This can't be undone.")) return;
    try {
      await api.deleteEvent(id);
      navigate("/my-events");
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !event) {
    return (
      <div className="empty">
        <p>{error}</p>
        <Link to="/">Back to events</Link>
      </div>
    );
  }
  if (!event) return <p className="muted">Loading...</p>;

  const spotsLeft = event.capacity - event.attendee_count;
  const isFull = spotsLeft <= 0;

  return (
    <div className="detail card">
      <Link to="/" className="back-link">&larr; All events</Link>

      <span className={`tag tag-${event.category}`}>{event.category}</span>
      <h1>{event.title}</h1>

      <div className="detail-info">
        <div><strong>When</strong><span>{formatDate(event.date)}</span></div>
        <div><strong>Where</strong><span>{event.location}</span></div>
        <div><strong>Organizer</strong><span>{event.organizer}</span></div>
        <div>
          <strong>Attendance</strong>
          <span>{event.attendee_count} / {event.capacity}</span>
        </div>
      </div>

      <div className="progress">
        <div
          className="progress-bar"
          style={{ width: `${Math.min(100, (event.attendee_count / event.capacity) * 100)}%` }}
        />
      </div>

      {event.description && <p className="description">{event.description}</p>}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="actions">
        {event.is_owner ? (
          <>
            <Link to={`/events/${id}/edit`} className="btn">Edit</Link>
            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          </>
        ) : event.is_attending ? (
          <button className="btn btn-outline" onClick={toggleRsvp} disabled={busy}>
            {busy ? "..." : "Cancel RSVP"}
          </button>
        ) : (
          <button className="btn" onClick={toggleRsvp} disabled={busy || isFull}>
            {isFull ? "Event is full" : busy ? "..." : "RSVP"}
          </button>
        )}
      </div>
    </div>
  );
}
