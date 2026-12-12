import { Link } from "react-router-dom";
import { formatDate } from "../utils";

export default function EventCard({ event }) {
  const spotsLeft = event.capacity - event.attendee_count;

  return (
    <Link to={`/events/${event.id}`} className="card event-card">
      <span className={`tag tag-${event.category}`}>{event.category}</span>
      <h3>{event.title}</h3>
      <p className="muted">{formatDate(event.date)}</p>
      <p className="muted">{event.location}</p>
      <div className="card-footer">
        <span>by {event.organizer}</span>
        <span className={spotsLeft <= 0 ? "full" : ""}>
          {spotsLeft <= 0 ? "Full" : `${spotsLeft} spots left`}
        </span>
      </div>
      {event.is_attending && <span className="going-badge">Going</span>}
    </Link>
  );
}
