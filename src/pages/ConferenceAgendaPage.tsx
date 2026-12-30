import { Link } from '@tanstack/react-router'
import { WhovaAgendaEmbed } from '../components/WhovaAgendaEmbed'
import { CONFERENCE_HUB_LINK } from '../lib/navLinks'

const INK = '#0a2a20'

export function ConferenceAgendaPage() {
  return (
    <div className="bg-white">
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-pcna-green">
          Ghana 2027 · #ADNA27
        </p>
        <h1
          className="font-heading text-3xl sm:text-4xl md:text-5xl font-black leading-tight"
          style={{ color: INK }}
        >
          Conference agenda
        </h1>
        <p className="mt-4 max-w-2xl text-gray-600 text-base sm:text-lg">
          Plenaries, panels, concurrent sessions, and evening events for 7 to 9 January 2027 at UPSA
          in Accra. The schedule updates from the conference programme.
        </p>
        <p className="mt-5">
          <Link
            to={CONFERENCE_HUB_LINK.to}
            className="font-bold text-pcna-green underline underline-offset-4 hover:text-green-800"
          >
            Back to the conference hub
          </Link>
        </p>
        <div className="mt-8 overflow-hidden rounded-3xl border border-black/10 bg-white p-2 sm:p-3 shadow-sm">
          <WhovaAgendaEmbed />
        </div>
      </section>
    </div>
  )
}
