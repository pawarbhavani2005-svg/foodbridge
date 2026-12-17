import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ registering }) {
  const { session, login, register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (session) return <Navigate to="/dashboard" replace />;

  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const result = registering ? await register(values) : await login(values);
      navigate(result.user.role === "donor" ? "/donor" : "/ngo");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="brand">foodbridge<span>.</span></Link>
      <section className="auth-card">
        <p className="eyebrow">{registering ? "BE PART OF THE CHANGE" : "WELCOME BACK"}</p>
        <h1>{registering ? "Good food goes further." : "Good to see you again."}</h1>
        <p className="auth-copy">{registering ? "Join your local food-sharing community." : "Sign in to your FoodBridge account."}</p>
        <form onSubmit={submit} className="form-stack">
          {registering && <label>Name<input name="name" autoComplete="name" required maxLength="100" /></label>}
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} minLength={registering ? 8 : undefined} required /></label>
          {registering && <>
            <label>City<input name="city" autoComplete="address-level2" required maxLength="100" /></label>
            <label>Account type<select name="role" defaultValue="donor"><option value="donor">Food donor</option><option value="ngo">NGO / community organization</option></select></label>
          </>}
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-green submit-button" disabled={pending}>{pending ? "Please wait…" : registering ? "Create account" : "Log in"} <span>↗</span></button>
        </form>
        <p className="auth-switch">{registering ? "Already a member?" : "New to FoodBridge?"} <Link to={registering ? "/login" : "/register"}>{registering ? "Log in" : "Create an account"}</Link></p>
      </section>
    </main>
  );
}
