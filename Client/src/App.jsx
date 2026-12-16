import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./Components/navbar";
import Home from "./features/home/home";
import Jobs from "./features/jobs/jobs";
import Faq from "./features/faq/faq";

export default function App() {
  return (
    <>
      <Navbar />
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/faq" element={<Faq />} />
      </Routes>
    </>
  );
}