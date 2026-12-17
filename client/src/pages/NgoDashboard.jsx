import { useCallback, useEffect, useState } from "react";
import DonationCard from "../components/DonationCard";
import { DashboardShell } from "./DonorDashboard";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function NgoDashboard() {
  const { session, logout } = useAuth();
  const [city, setCity] = useState(session.user.city);
  const [available, setAvailable] = useState([]);
  const [claimed, setClaimed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState("");

  const loadClaimed = useCallback(async () => {
    const result = await apiRequest("/donations/mine", { token: session.token });
    setClaimed(result.donations);
  }, [session.token]);

  const search = useCallback(async (searchCity) => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest(`/donations?city=${encodeURIComponent(searchCity.trim())}`, { token: session.token });
      setAvailable(result.donations);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => {
    loadClaimed().catch((requestError) => setError(requestError.message));
    search(session.user.city);
  }, [loadClaimed, search, session.user.city]);

  async function claim(donation) {
    setPendingId(donation._id);
    setError("");
    try {
      await apiRequest(`/donations/${donation._id}/claim`, { token: session.token, method: "POST" });
      setAvailable((current) => current.filter((item) => item._id !== donation._id));
      await loadClaimed();
    } catch (requestError) {
      setError(requestError.message);
      await search(city);
      await loadClaimed();
    } finally {
      setPendingId("");
    }
  }

  async function complete(donation) {
    setPendingId(donation._id);
    setError("");
    try {
      await apiRequest(`/donations/${donation._id}/status`, {
        token: session.token,
        method: "PATCH",
        body: JSON.stringify({ status: "completed" })
      });
      await loadClaimed();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPendingId("");
    }
  }

  return (
    <DashboardShell session={session} logout={logout}>
      <header className="page-heading"><div><p className="eyebrow">NGO DASHBOARD · {session.user.city.toUpperCase()}</p><h1>Good food is close by.</h1><p>Find a local donation and help it reach your community.</p></div></header>
      {error && <p className="error-banner" role="alert">{error}</p>}
      <section className="surface search-surface">
        <form className="search-form" onSubmit={(event) => { event.preventDefault(); search(city); }}>
          <label htmlFor="city-search">Find donations in your city</label>
          <div><span className="search-mark">⌕</span><input id="city-search" value={city} onChange={(event) => setCity(event.target.value)} required /><button className="button button-green">Search</button></div>
        </form>
        <div className="section-heading section-heading-between results-heading"><div><h2>Available donations</h2><p>Fresh local food, ready to be claimed.</p></div><span className="count">{available.length}</span></div>
        {loading ? <p className="empty-state">Looking for local donations…</p> : available.length === 0 ? <p className="empty-state">No available donations found in {city || "this city"}. Check back soon.</p> :
          <div className="donation-list card-grid">{available.map((donation) => <DonationCard key={donation._id} donation={donation} action={claim} actionLabel="Claim donation" busy={pendingId === donation._id} />)}</div>}
      </section>
      <section className="surface claimed-surface">
        <div className="section-heading section-heading-between"><div><h2>Your claimed food</h2><p>Keep track of pickups and completed donations.</p></div><span className="count">{claimed.length}</span></div>
        {claimed.length === 0 ? <p className="empty-state compact">Donations you claim will be listed here.</p> :
          <div className="donation-list">{claimed.map((donation) => <DonationCard key={donation._id} donation={donation} action={donation.status === "claimed" ? complete : null} actionLabel="Mark as received" busy={pendingId === donation._id} />)}</div>}
      </section>
    </DashboardShell>
  );
}
