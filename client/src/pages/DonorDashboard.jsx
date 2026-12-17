import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DonationCard from "../components/DonationCard";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const blankForm = { title: "", description: "", quantity: "", unit: "servings", pickupAddress: "" };

export default function DonorDashboard() {
  const { session, logout } = useAuth();
  const [donations, setDonations] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDonations = useCallback(async () => {
    try {
      const result = await apiRequest("/donations/mine", { token: session.token });
      setDonations(result.donations);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => { loadDonations(); }, [loadDonations]);

  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setError("");
    setNotice("");
    try {
      await apiRequest("/donations", {
        token: session.token,
        method: "POST",
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          city: session.user.city,
          expiresAt: new Date(expiresAt).toISOString()
        })
      });
      setForm(blankForm);
      setExpiresAt("");
      setNotice("Donation posted. Local NGOs can now find it.");
      await loadDonations();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  async function cancel(donation) {
    setPending(true);
    setError("");
    try {
      await apiRequest(`/donations/${donation._id}/status`, {
        token: session.token,
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" })
      });
      await loadDonations();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <DashboardShell session={session} logout={logout}>
      <header className="page-heading"><div><p className="eyebrow">DONOR DASHBOARD · {session.user.city.toUpperCase()}</p><h1>Share what’s good.</h1><p>Post extra food and help it find a good home nearby.</p></div></header>
      {error && <p className="error-banner" role="alert">{error}</p>}
      <div className="dashboard-grid">
        <section className="surface">
          <div className="section-heading"><span className="section-icon">✳</span><div><h2>Post a donation</h2><p>Tell local NGOs what you have to share.</p></div></div>
          <form className="form-stack donation-form" onSubmit={submit}>
            <label>Food name<input name="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Fresh vegetable boxes" maxLength="120" required /></label>
            <label>Details <span className="muted">(optional)</span><textarea name="description" rows="3" maxLength="1000" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Helpful details about your food" /></label>
            <div className="form-row">
              <label>Quantity<input name="quantity" type="number" min="0.1" step="0.1" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required /></label>
              <label>Unit<select name="unit" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })}><option value="servings">Servings</option><option value="kg">Kilograms</option><option value="boxes">Boxes</option><option value="items">Items</option></select></label>
            </div>
            <label>Pickup address<input name="pickupAddress" value={form.pickupAddress} onChange={(event) => setForm({ ...form, pickupAddress: event.target.value })} maxLength="250" required /></label>
            <label>Available until<input type="datetime-local" value={expiresAt} min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)} onChange={(event) => setExpiresAt(event.target.value)} required /></label>
            {notice && <p className="success-message" role="status">{notice}</p>}
            <button className="button button-green" disabled={pending}>{pending ? "Saving…" : "Share this donation"} <span>↗</span></button>
          </form>
        </section>
        <section className="surface">
          <div className="section-heading section-heading-between"><div><h2>Your donations</h2><p>Follow your shared food from post to pickup.</p></div><span className="count">{donations.length}</span></div>
          {loading ? <p className="empty-state">Loading your donations…</p> : donations.length === 0 ? <p className="empty-state">Your donations will appear here after you post one.</p> :
            <div className="donation-list">{donations.map((donation) => <DonationCard key={donation._id} donation={donation} action={donation.status === "available" ? cancel : null} actionLabel="Cancel listing" busy={pending} />)}</div>}
        </section>
      </div>
    </DashboardShell>
  );
}

export function DashboardShell({ session, logout, children }) {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/">foodbridge<span>.</span></Link>
        <div className="side-label">YOUR SPACE</div>
        <div className="side-current"><span>{session.user.role === "donor" ? "↗" : "⌕"}</span>{session.user.role === "donor" ? "My donations" : "Find food"}</div>
        <div className="sidebar-bottom"><div className="user-avatar">{session.user.name.charAt(0).toUpperCase()}</div><div className="user-summary"><strong>{session.user.name}</strong><span>{session.user.city} · {session.user.role.toUpperCase()}</span></div><button className="logout" onClick={logout} aria-label="Log out">↗</button></div>
      </aside>
      <div className="main-column"><header className="topbar"><span>Food rescue, made local</span><span className="online-dot">● <b>Community is growing</b></span></header><div className="page-content">{children}</div></div>
    </main>
  );
}
