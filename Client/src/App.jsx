
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'

import { Toaster } from 'react-hot-toast'

<<<<<<< Updated upstream
import Navbar from './Components/navbar.jsx'
import Home from './features/home/home.jsx'
import Jobs from './features/jobs/jobs.jsx'
import FAQ from './features/faq/faq.jsx'
=======
import Navbar from "./Components/navbar.jsx";
import Home from "./features/home/home.jsx";
import Jobs from "./features/jobs/jobs.jsx";
import JobDetails from "./features/jobs/jobDetails.jsx";
import FAQ from "./features/faq/faq.jsx";
import AboutUs from "./features/about_us/about_us.jsx";
import Roadmap from "./features/roadmap/roadmap.jsx";
import Login from "./features/login/login.jsx";
import Signup from "./features/signup/signup.jsx";
import Register from "./features/auth/register.jsx";
import Admin from "./features/admin/admin.jsx";
import AuthProvider from "./features/auth/AuthProvider.jsx";
import { useAuth } from "./features/auth/authState.js";
import Footer from "./Components/footer.jsx";
import EmployerDashboard from "./features/employer/employer.jsx";
>>>>>>> Stashed changes

function JobsRoute() {
  const { search } = useLocation()

  return <Jobs key={search} />
}

export default function App() {
  return (
    <BrowserRouter>

      <Toaster position="top-right" />

      {/* Shared navigation */}
      <Navbar />

<<<<<<< Updated upstream
      <Routes>
=======
          {/* Jobs and Internships Page */}
          <Route path="/jobs" element={<JobsRoute />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
>>>>>>> Stashed changes

        {/* Homepage */}
        <Route path="/" element={<Home />} />

        {/* Jobs and Internships Page */}
        <Route path="/jobs" element={<JobsRoute />} />

        {/* FAQ Page */}
        <Route path="/faq" element={<FAQ />} />

      </Routes>

    </BrowserRouter>
  )
}
