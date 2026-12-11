import '@/components/home/home.css'
import Hero from '@/components/home/Hero'
import Modules from '@/components/home/Modules'
import Stats from '@/components/home/Stats'
import ProgressPreview from '@/components/home/ProgressPreview'
import Path from '@/components/home/Path'
import Closing from '@/components/home/Closing'

// The home page, top to bottom: the open box, the packing list, stats, progress, the path, and the closing panel.
export default function Home() {
  return (
    <>
      <Hero />
      <Modules />
      <Stats />
      <ProgressPreview />
      <Path />
      <Closing />
    </>
  )
}
