
import Navbar from '../components/Navbar'
import { getRandomHomeBackground } from '../data/backgrounds'
import { Link } from 'react-router-dom'

function Home() {
  const randomBackground = getRandomHomeBackground()

  return (
    <main>
      <Navbar />

      <section
        className="hero"
        style={{
          backgroundImage: `
            linear-gradient(
              rgba(17, 17, 19, 0.55),
              rgba(17, 17, 19, 0.85)
            ),
            url("${randomBackground}")
          `,
        }}
      >
        <p className="eyebrow">
          A PERSONAL ARCHIVE · EST. 2026
        </p>

        <h1>
          Everything
          <br />
          worth keeping
          <br />
          track of.
        </h1>

        <p className="hero-description">
          Manga, manhwa, manhua and webcomics I've read.
          <br />
          Shows I've watched.
          <br />
          Things I might have quit halfway through.
          <br />
          Information I might need someday.
          <br />
          P.S. For my future self. ^_^
          <br />
          And an unreasonable amount of other stuff for absolutely no reason at all.
        </p>

        <Link to="/collections" className="explore-link">
          TAKE A LOOK AROUND ↗
        </Link>
      </section>
    </main>
  )
}

export default Home
