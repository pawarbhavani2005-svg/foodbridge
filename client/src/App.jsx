import { Link, Navigate, Route, Routes } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import DonorDashboard from "./pages/DonorDashboard";
import NgoDashboard from "./pages/NgoDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { session } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<AuthPage registering={false} />} />
      <Route path="/register" element={<AuthPage registering />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Navigate to={session?.user.role === "donor" ? "/donor" : "/ngo"} replace />} />
      </Route>
      <Route element={<ProtectedRoute roles={["donor"]} />}>
        <Route path="/donor" element={<DonorDashboard />} />
      </Route>
      <Route element={<ProtectedRoute roles={["ngo"]} />}>
        <Route path="/ngo" element={<NgoDashboard />} />
      </Route>
      <Route path="*" element={<Landing />} />
    </Routes>
  );
}

function Landing() {
  const { session } = useAuth();
  return (
    <main className="landing">
      <nav className="landing-nav"><Link className="brand" to="/">foodbridge<span>.</span></Link><div><Link className="landing-login" to={session ? "/dashboard" : "/login"}>{session ? "My dashboard" : "Log in"}</Link><Link className="button button-dark" to={session ? "/dashboard" : "/register"}>{session ? "Open dashboard" : "Join FoodBridge"} <span>↗</span></Link></div></nav>
      <section className="hero">
        <div className="hero-copy"><p className="eyebrow"><span className="pulse" /> GOOD FOOD. GOOD NEIGHBOURS.</p><h1>Pass it on.<br /><em>Not the good food.</em></h1><p className="intro">A little extra on your table can make a big difference somewhere else. Connect surplus food with people who need it, right in your community.</p><div className="hero-actions"><Link className="button button-green" to="/register">Get started <span>↗</span></Link><a className="text-link" href="#how">See how it works <span>↓</span></a></div><div className="community-note"><div className="avatar-stack"><span>D</span><span>N</span><span>+</span></div><p>Made for local donors<br />and community NGOs</p></div></div>
        <div className="hero-art" aria-label="Illustration of fresh produce"><div className="sun" /><div className="art-label"><span>✳</span> GOOD FOOD<br />GOES FURTHER</div><div className="fruit fruit-orange">✿</div><div className="fruit fruit-green">✳</div><div className="fruit fruit-yellow">✺</div><div className="leaf leaf-one" /><div className="leaf leaf-two" /><span className="art-caption">a better kind of food chain ↗</span></div>
      </section>
      <section className="how" id="how"><p className="eyebrow">SMALL ACTION, REAL IMPACT</p><h2>Good things happen when<br />we share what we have.</h2><div className="steps"><article><span>01</span><h3>Post what’s extra</h3><p>Donors list surplus food and when it needs to be picked up.</p></article><article><span>02</span><h3>Find it nearby</h3><p>Local NGOs discover available donations in their city.</p></article><article><span>03</span><h3>Make it matter</h3><p>Claim a donation and get good food to people, not a landfill.</p></article></div></section>
      <footer><Link className="brand" to="/">foodbridge<span>.</span></Link><span>Share more. Waste less. Bring us together.</span></footer>
    </main>
  );
}
