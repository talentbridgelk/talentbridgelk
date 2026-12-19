import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import { Toaster } from "react-hot-toast";

import Navbar from "./Components/navbar.jsx";
import Home from "./features/home/home.jsx";
import Jobs from "./features/jobs/jobs.jsx";
import FAQ from "./features/faq/faq.jsx";
import AboutUs from "./features/about-us/aboutUs.jsx";

function JobsRoute() {
  const { search } = useLocation();

  return <Jobs key={search} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />

      {/* Shared navigation */}
      <Navbar />

      <Routes>
        {/* Homepage */}
        <Route path="/" element={<Home />} />

        {/* Jobs and Internships Page */}
        <Route path="/jobs" element={<JobsRoute />} />

        {/* FAQ Page */}
        <Route path="/faq" element={<FAQ />} />

        {/* About-us Page */}
        <Route path="/about-us" element={<AboutUs />} />
      </Routes>
    </BrowserRouter>
  );
}
