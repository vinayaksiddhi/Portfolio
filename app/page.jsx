import Hero from '../components/sections/Hero'
import About from '../components/sections/About'
import Skills from '../components/sections/Skills'
import Experience from '../components/sections/Experience'
import Hackathons from '../components/sections/Hackathons'
import Achievements from '../components/sections/Achievements'
import Certifications from '../components/sections/Certifications'
import Projects from '../components/sections/Projects'
import BeyondCode from '../components/sections/BeyondCode'
import Contact from '../components/sections/Contact'
import { getPublicPortfolioData } from '@/lib/portfolio-data'

export const revalidate = 300

export default async function Home() {
  const data = await getPublicPortfolioData()

  return (
    <main className="relative bg-paper text-ink">
      <Hero profile={data.profile} projects={data.projects} socials={data.socials} />
      <About profile={data.profile} />
      <Skills skills={data.skills} />
      <Experience experience={data.experience} />
      <Hackathons hackathons={data.hackathons} />
      <Achievements achievements={data.achievements} />
      <Certifications certifications={data.certifications} />
      <Projects projects={data.projects} />
      <BeyondCode beyondData={data.beyond} />
      <Contact profile={data.profile} socials={data.socials} />
    </main>
  )
}
