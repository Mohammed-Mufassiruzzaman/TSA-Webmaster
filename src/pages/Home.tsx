import '@/components/home/home.css'
import Hero from '@/components/home/Hero'
import TopicMarquee from '@/components/home/TopicMarquee'
import Modules from '@/components/home/Modules'
import Stats from '@/components/home/Stats'
import ProgressPreview from '@/components/home/ProgressPreview'
import Habits from '@/components/home/Habits'
import Closing from '@/components/home/Closing'

// The home page, top to bottom: hero, topic marquee, modules, stats, progress, habits, closing.
export default function Home() {
  return (
    <>
      <Hero />
      <TopicMarquee />
      <Modules />
      <Stats />
      <ProgressPreview />
      <Habits />
      <Closing />
    </>
  )
}
