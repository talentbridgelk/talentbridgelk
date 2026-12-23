import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import { Toaster } from "react-hot-toast";

import Navbar from "./Components/navbar.jsx";
import Home from "./features/home/home.jsx";
import Jobs from "./features/jobs/jobs.jsx";
import FAQ from "./features/faq/faq.jsx";
import AboutUs from "./features/about_us/about_us.jsx";
import Roadmap from "./features/roadmap/roadmap.jsx";
import Login from "./features/login/login.jsx";
import Signup from "./features/signup/signup.jsx";
import Register from "./features/auth/register.jsx";
import Footer from "./Components/footer.jsx";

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

        {/* Career Roadmap Page */}
        <Route path="/roadmap" element={<Roadmap />} />

        {/* FAQ Page */}
        <Route path="/faq" element={<FAQ />} />

        {/* About page */}
        <Route path="/about_us" element={<AboutUs />} />

        {/* Login Page */}
        <Route path="/login" element={<Login />} />

        {/* Signup Page */}
        <Route path="/signup" element={<Signup />} />

        {/* Register Page */}
        <Route path="/register" element={<Register />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
