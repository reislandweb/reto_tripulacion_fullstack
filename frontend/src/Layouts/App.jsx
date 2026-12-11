import Header from "../components/Header/Header";
import Dashboard from "../pages/Dashboard/Dashboard";
import Footer from "../components/Footer/Footer";
import "./App.css";

export default function App() {
  return (
    <>
      <Header />
      
      <main>
        <Dashboard />
      </main>

      <Footer />
    </>
  );
}
