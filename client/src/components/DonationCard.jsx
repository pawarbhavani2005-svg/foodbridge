import { useEffect, useState } from "react";

export function ExpiryCountdown({ expiresAt }) {
  const [remaining, setRemaining] = useState(() => Math.max(0, new Date(expiresAt).getTime() - Date.now()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  if (!remaining) return <span className="expiry expired">Expired</span>;
  const hours = Math.floor(remaining / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1000);
  const value = hours >= 24
    ? `${Math.floor(hours / 24)}d ${hours % 24}h left`
    : `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")} left`;
  return <span className="expiry">{value}</span>;
}

export default function DonationCard({ donation, action, actionLabel, busy }) {
  return (
    <article className="donation-card">
      <div className="card-heading">
        <div><span className={`status status-${donation.status}`}>{donation.status}</span><h3>{donation.title}</h3></div>
        <ExpiryCountdown expiresAt={donation.expiresAt} />
      </div>
      {donation.description && <p className="card-description">{donation.description}</p>}
      <div className="card-details">
        <span>{donation.quantity} {donation.unit}</span>
        <span>{donation.city}</span>
        {donation.donor?.name && <span>From {donation.donor.name}</span>}
      </div>
      <p className="pickup"><strong>Pickup</strong> · {donation.pickupAddress}</p>
      {action && <button className="button button-green card-action" disabled={busy} onClick={() => action(donation)}>{busy ? "Please wait…" : actionLabel}</button>}
    </article>
  );
}
