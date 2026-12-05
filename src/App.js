import { Routes, Route } from 'react-router-dom'
import NetworkBackground   from './components/NetworkBackground'
import PaintingBackground  from './components/PaintingBackground'
import TechArticleOverlay  from './components/TechArticleOverlay'
import CursorGlow       from './components/CursorGlow'
import Navbar            from './components/Navbar'
import Hero              from './components/Hero'
import About             from './components/About'
import SkillNetwork      from './components/SkillNetwork'
import Experience        from './components/Experience'
import Programs          from './components/Programs'
import Contact           from './components/Contact'
import BuildProgress     from './components/BuildProgress'
import Blogs             from './components/Blogs'
import BlogPost          from './components/BlogPost'
import './App.scss'

function App() {
  return (
    <div className="app-root">
      <PaintingBackground />
      <TechArticleOverlay />
      <NetworkBackground />
      <CursorGlow />
      <Navbar />
      <Routes>
        <Route path="/" element={
          <>
            <BuildProgress />
            <main>
              <Hero />
              <About />
              <SkillNetwork />
              <Experience />
              <Programs />
              <Contact />
            </main>
          </>
        } />
        <Route path="/blogs"     element={<Blogs />} />
        <Route path="/blogs/:id" element={<BlogPost />} />
      </Routes>
    </div>
  )
}

export default App
