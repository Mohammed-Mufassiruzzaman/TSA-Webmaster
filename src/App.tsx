import { BrowserRouter, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import { MotionConfig } from 'motion/react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import PageTransition from '@/components/layout/PageTransition'
import ScrollToTop from '@/components/layout/ScrollToTop'
import RouteAnnouncer from '@/components/layout/RouteAnnouncer'
import Rewards from '@/components/layout/Rewards'
import Intro from '@/components/intro/Intro'
import Home from '@/pages/Home'
import Learn from '@/pages/Learn'
import Lesson from '@/pages/Lesson'
import Progress from '@/pages/Progress'
import Certificate from '@/pages/Certificate'
import Glossary from '@/pages/Glossary'
import Sources from '@/pages/Sources'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    // Every Motion animation follows the visitor's reduced-motion setting.
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <RouteAnnouncer />
      <Rewards />
      <Intro />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <PageTransition>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:moduleId/checkpoint" element={<Lesson />} />
            <Route path="/learn/:moduleId/:lessonId" element={<Lesson />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/certificate" element={<Certificate />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="/sources" element={<Sources />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </main>
      <Footer />
      <Toaster theme="light" position="bottom-right" />
    </BrowserRouter>
    </MotionConfig>
  )
}
