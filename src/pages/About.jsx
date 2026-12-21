
import Navbar from '../components/Navbar'
import { getRandomAboutBackground } from '../data/backgrounds'

function About() {
  const randomBackground = getRandomAboutBackground()

  return (
    <main>
      <Navbar />

      <section
        className="about-page"
        style={{
          backgroundImage: `
            linear-gradient(
              rgba(17, 17, 19, 0.65),
              rgba(17, 17, 19, 0.88)
            ),
            url("${randomBackground}")
          `,
        }}
      >
        <p className="eyebrow">
          A LITTLE ABOUT THIS PLACE
        </p>

        <h1>
          So, what exactly
          <br />
          is Esoterica?
        </h1>

        <div className="about-content">

          <p>
            An archive of everything that is worth keeping track of.
          </p>

          <p>
            Things I've read, watched, discovered, learned,
            found interesting, or randomly decided I should
            probably remember.
          </p>

          <p>
            Manga, manhwa, movies, shows, interesting websites,
            random facts, useful resources, unfinished interests
            and an unreasonable amount of other things.
          </p>

          <p>
            Basically, if something catches my attention,
            there's a chance it might end up here.
          </p>

          <p>
            I like having things documented. I don't particularly
            trust my memory, and relying on random notes scattered
            across different apps is not exactly a sustainable system.
          </p>

          <p>
            So this is my attempt at keeping everything in one place.
            Accessible, organised, and hopefully not forgotten.
          </p>

          <p className="about-signature">
            Made for my present self, future self,
            and anyone who happens to stumble across it.
          </p>

        </div>

        <div className="about-footer">
          <span>ESOTERICA</span>
          <span>EST. 2026</span>
        </div>

      </section>
    </main>
  )
}

export default About
