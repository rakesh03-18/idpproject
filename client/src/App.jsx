import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import './index.css'
import { Layout } from './components/Layout.jsx'
import { Home } from './pages/Home.jsx'
import { StudentHome } from './pages/student/StudentHome.jsx'
import { Hackathons } from './pages/student/Hackathons.jsx'
import { RoadmapGenerator } from './pages/student/RoadmapGenerator.jsx'
import { StudentClone } from './pages/student/StudentClone.jsx'
import { JobHome } from './pages/job/JobHome.jsx'
import { JobMatch } from './pages/job/JobMatch.jsx'
import { GapDetector } from './pages/job/GapDetector.jsx'
import { About } from './pages/About.jsx'
import { Features } from './pages/Features.jsx'
import { ResultsPage } from './pages/ResultsPage.jsx'

function App() {
  const location = useLocation()
  return (
    <Layout>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/features" element={<Features />} />

            <Route path="/student" element={<StudentHome />} />
            <Route path="/student/hackathons" element={<Hackathons />} />
            <Route path="/student/hackathons/results" element={<ResultsPage kind="hackathons" />} />
            <Route path="/student/roadmap" element={<RoadmapGenerator />} />
            <Route path="/student/roadmap/results" element={<ResultsPage kind="roadmap" />} />
            <Route path="/student/clone" element={<StudentClone />} />
            <Route path="/student/clone/results" element={<ResultsPage kind="clone" />} />

            <Route path="/job" element={<JobHome />} />
            <Route path="/job/match" element={<JobMatch />} />
            <Route path="/job/match/results" element={<ResultsPage kind="jobs" />} />
            <Route path="/job/gap" element={<GapDetector />} />
            <Route path="/job/gap/results" element={<ResultsPage kind="gap" />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </Layout>
  )
}

export default App
