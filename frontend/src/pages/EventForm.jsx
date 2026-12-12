import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { CATEGORIES, toInputDate } from "../utils";

const emptyForm = {
  title: "",
  description: "",
  location: "",
  date: "",
  capacity: 20,
  category: "social",
};

function validate(form) {
  const errors = {};
  if (form.title.trim().length < 3) errors.title = "Title must be at least 3 characters.";
  if (!form.location.trim()) errors.location = "Location is required.";
  if (!form.date) {
    errors.date = "Pick a date and time.";
  } else if (new Date(form.date) < new Date()) {
    errors.date = "Date can't be in the past.";
  }
  const cap = Number(form.capacity);
  if (!Number.isInteger(cap) || cap < 1) errors.capacity = "Capacity must be a whole number of at least 1.";
  if (cap > 10000) errors.capacity = "That's a lot of people. Max is 10000.";
  return errors;
}

export default function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    api
      .getEvent(id)
      .then((ev) => {
        if (!ev.is_owner) {
          setServerError("You can only edit events you created.");
          return;
        }
        setForm({
          title: ev.title,
          description: ev.description,
          location: ev.location,
          date: toInputDate(ev.date),
          capacity: ev.capacity,
          category: ev.category,
        });
      })
      .catch((err) => setServerError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // clear the error for this field once they start fixing it
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload = {
      ...form,
      capacity: Number(form.capacity),
      date: new Date(form.date).toISOString(),
    };

    setSaving(true);
    try {
      const saved = isEdit
        ? await api.updateEvent(id, payload)
        : await api.createEvent(payload);
      navigate(`/events/${saved.id}`);
    } catch (err) {
      // show field errors from Django next to the inputs if we can
      if (err.fields && typeof err.fields === "object" && !err.fields.detail) {
        const fieldErrors = {};
        for (const [key, val] of Object.entries(err.fields)) {
          fieldErrors[key] = Array.isArray(val) ? val.join(" ") : val;
        }
        setErrors(fieldErrors);
      } else {
        setServerError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <div className="form-page card">
      <h1>{isEdit ? "Edit Event" : "Create an Event"}</h1>

      {serverError && <div className="alert alert-error">{serverError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <label>
          Title
          <input name="title" value={form.title} onChange={handleChange}
            className={errors.title ? "invalid" : ""} />
          {errors.title && <small className="error">{errors.title}</small>}
        </label>

        <label>
          Description
          <textarea name="description" rows="4" value={form.description}
            onChange={handleChange} placeholder="What's the event about? (optional)" />
        </label>

        <label>
          Location
          <input name="location" value={form.location} onChange={handleChange}
            className={errors.location ? "invalid" : ""} />
          {errors.location && <small className="error">{errors.location}</small>}
        </label>

        <div className="form-row">
          <label>
            Date &amp; time
            <input type="datetime-local" name="date" value={form.date}
              onChange={handleChange} className={errors.date ? "invalid" : ""} />
            {errors.date && <small className="error">{errors.date}</small>}
          </label>

          <label>
            Capacity
            <input type="number" name="capacity" min="1" value={form.capacity}
              onChange={handleChange} className={errors.capacity ? "invalid" : ""} />
            {errors.capacity && <small className="error">{errors.capacity}</small>}
          </label>
        </div>

        <label>
          Category
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>

        <div className="actions">
          <button type="submit" className="btn" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create event"}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
