import Header from "../components/Header/Header";
import Dashboard from "../pages/Dashboard/Dashboard";
import Footer from "../components/Footer/Footer";
import "./App.css";

export default function App() {
  return (
    <div className="hs-app-shell">
      <Header />
      <main className="hs-app-main">
        <Dashboard />
      </main>

      <Footer />
    </div>
  );
}
