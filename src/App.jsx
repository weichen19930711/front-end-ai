import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toast";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import AddUser from "./pages/AddUser";
import Countries from "./pages/Countries";
import CountryShowcase from "./pages/CountryShowcase";
import Components from "./pages/Components";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/users/new" element={<AddUser />} />
            <Route path="/countries" element={<Countries />} />
            <Route path="/countries/showcase" element={<CountryShowcase />} />
            <Route path="/ui" element={<Components />} />
          </Routes>
        </div>
      </Toaster>
    </BrowserRouter>
  );
}
