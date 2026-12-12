import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

function validate(form) {
  const errors = {};
  if (!/^[\w.@+-]{3,150}$/.test(form.username)) {
    errors.username = "3+ characters, letters, numbers and @/./+/-/_ only.";
  }
  if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (form.password.length < 8) {
    errors.password = "Password needs at least 8 characters.";
  }
  if (form.password !== form.confirm) {
    errors.confirm = "Passwords don't match.";
  }
  return errors;
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await register({
        username: form.username,
        email: form.email,
        password: form.password,
      });
      navigate("/");
    } catch (err) {
      if (err.fields && !err.fields.detail) {
        const fieldErrors = {};
        for (const [key, val] of Object.entries(err.fields)) {
          fieldErrors[key] = Array.isArray(val) ? val.join(" ") : val;
        }
        setErrors(fieldErrors);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page card">
      <h1>Create account</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <label>
          Username
          <input value={form.username} onChange={update("username")}
            className={errors.username ? "invalid" : ""} />
          {errors.username && <small className="error">{errors.username}</small>}
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={update("email")}
            className={errors.email ? "invalid" : ""} />
          {errors.email && <small className="error">{errors.email}</small>}
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={update("password")}
            className={errors.password ? "invalid" : ""} autoComplete="new-password" />
          {errors.password && <small className="error">{errors.password}</small>}
        </label>
        <label>
          Confirm password
          <input type="password" value={form.confirm} onChange={update("confirm")}
            className={errors.confirm ? "invalid" : ""} autoComplete="new-password" />
          {errors.confirm && <small className="error">{errors.confirm}</small>}
        </label>
        <button type="submit" className="btn btn-block" disabled={loading}>
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="muted center">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
