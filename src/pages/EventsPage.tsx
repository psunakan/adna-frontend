import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { CONFERENCE_AGENDA_LINK, CONFERENCE_HUB_LINK } from '../lib/navLinks'
import { RegistrationModal } from '../components/RegistrationModal'
import { ProgramModal } from '../components/ProgramModal'
import { GalleryModal } from '../components/GalleryModal'

// Ordered chronologically by time of day printed on each flyer (9AM, then 10AM, then
// 2PM). "-v2" flyers are updated/redesigned versions of the same session that were
// added later and are kept alongside the originals.
const PANEL_IMAGES = [
  '/Panel/panel-hypertension-diaspora-9am.jpeg',
  '/Panel/panel-no-bed-no-excuse-9am.jpeg',
  '/Panel/panel-hypertension-diaspora-9am-v2.jpeg',
  '/Panel/panel-no-bed-no-excuse-9am-v2.jpeg',
  '/Panel/panel-transitional-care-10am.jpeg',
  '/Panel/panel-transitional-care-10am-v2.jpeg',
  '/Panel/panel-ethical-recruitment-2pm.jpeg',
  '/Panel/panel-ethical-recruitment-2pm-v2.jpeg',
]

// Ordered chronologically by time of day on Aug 21, 2026 (11:15 AM breakouts, then
// 3:30 PM breakouts). "-v2"/"-v3" flyers are updated/redesigned versions of the same
// session that were added later and are kept alongside the originals.
const WORKSHOP_IMAGES = [
  '/Workshop/workshop-maternal-health-1115am.jpeg',
  '/Workshop/workshop-advanced-practice-1115am.jpeg',
  '/Workshop/workshop-hiv-care-1115am.jpeg',
  '/Workshop/workshop-blood-pressure-1115am.jpeg',
  '/Workshop/workshop-advanced-practice-1115am-v2.jpeg',
  '/Workshop/workshop-postpartum-care-1115am.jpeg',
  '/Workshop/workshop-hiv-care-1115am-v2.jpeg',
  '/Workshop/workshop-advocacy-in-action-330pm.jpeg',
  '/Workshop/workshop-ai-machine-learning-330pm.jpeg',
  '/Workshop/workshop-financial-literacy-330pm.jpeg',
  '/Workshop/workshop-health-equity-leadership-330pm.jpeg',
  '/Workshop/workshop-financial-literacy-330pm-v2.jpeg',
  '/Workshop/workshop-advocacy-in-action-330pm-v2.jpeg',
  '/Workshop/workshop-health-equity-leadership-330pm-v2.jpeg',
  '/Workshop/workshop-ai-machine-learning-330pm-v2.jpeg',
  '/Workshop/workshop-financial-literacy-330pm-v3.jpeg',
]

export function EventsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [regOpen, setRegOpen] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)
  const [workshopOpen, setWorkshopOpen] = useState(false)
  const programOpen = location.pathname === '/events/ADNA26Agenda'

  // Deep link from the homepage / nav ("/events#ghana-2027"): scroll to the Accra
  // January 2027 card and briefly highlight it.
  useEffect(() => {
    if (location.hash !== 'ghana-2027') return undefined
    const el = document.getElementById('ghana-2027')
    if (!el) return undefined
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    el.classList.add('event-highlight')
    const t = setTimeout(() => el.classList.remove('event-highlight'), 2600)
    return () => {
      clearTimeout(t)
      el.classList.remove('event-highlight')
    }
  }, [location.hash])

  const openProgram = () => navigate({ to: '/events/ADNA26Agenda' })
  const closeProgram = () => navigate({ to: '/events' })

  return (
    <section id="events">
      <div className="py-6 sm:py-12 lg:py-20 bg-pcna-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6 sm:mb-10 lg:mb-16">
            <h2
              className="font-heading text-2xl sm:text-4xl md:text-6xl font-black tracking-widest uppercase mb-4"
              style={{ color: '#0a3d2e' }}
            >
              Upcoming Events &amp; Summits
            </h2>
            <div className="w-16 h-1 bg-pcna-red mx-auto mt-4" />
            <p className="text-gray-600 mt-6 text-base sm:text-lg md:text-xl font-bold max-w-2xl mx-auto">
              Join us at our major global gatherings as we drive innovation and leadership in the
              African nursing diaspora.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-12">
              <div
                id="ghana-2027"
                className="scroll-mt-6 bg-white rounded-2xl shadow-xl overflow-hidden group hover:shadow-2xl transition-all duration-500"
              >
                <div className="bg-pcna-green relative overflow-hidden">
                  <img
                    src="/assets/ghana-conference-2027v2.jpeg"
                    alt="G-DNA Global Health Conference Accra"
                    className="w-full h-auto object-contain"
                  />
                  <div className="absolute top-6 left-6">
                    <span className="px-3 py-1 bg-pcna-red text-xs font-bold uppercase rounded-full shadow-sm">
                      UPCOMING
                    </span>
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-shrink-0 h-auto w-auto px-3.5 py-2.5 bg-pcna-light rounded-xl flex flex-col items-center justify-center border border-pcna-green/20 shadow-sm self-center">
                      <span className="text-pcna-green font-bold text-xl leading-none">07-09</span>
                      <span className="text-pcna-green text-xs font-bold uppercase mt-1">JAN</span>
                    </div>
                    <div>
                      <p className="text-pcna-green font-bold text-base sm:text-lg md:text-xl">
                        Accra, Ghana
                      </p>
                      <p className="text-base sm:text-lg md:text-xl text-gray-500 font-bold">
                        Kofi Ohene-Konadu Auditorium (UPSA) Accra, Ghana
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed mb-6 text-base sm:text-lg md:text-xl font-bold">
                    A transformative summit connecting African nurses across the diaspora and the
                    continent for a healthier future.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <a
                      href="https://campaign.g-dna.org/register"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full sm:flex-1 text-center px-8 py-3 bg-pcna-green text-white font-bold rounded-md hover:bg-green-800 transition-all text-sm uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer"
                    >
                      Register Now
                    </a>
                    <Link
                      to={CONFERENCE_HUB_LINK.to}
                      aria-label="Open the Ghana 2027 Conference Hub"
                      className="block w-full sm:flex-1 text-center px-8 py-3 border-2 border-pcna-green text-pcna-green font-bold rounded-md hover:bg-pcna-green hover:text-white transition-all text-sm uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer whitespace-nowrap"
                    >
                      Conference Hub
                    </Link>
                    <Link
                      to={CONFERENCE_AGENDA_LINK.to}
                      aria-label="Open the Ghana 2027 conference agenda"
                      className="block w-full sm:flex-1 text-center px-8 py-3 border-2 border-pcna-green text-pcna-green font-bold rounded-md hover:bg-pcna-green hover:text-white transition-all text-sm uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer whitespace-nowrap"
                    >
                      Agenda
                    </Link>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-gray-500 uppercase tracking-wider mb-6">
                  Past Events
                </h3>
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden opacity-90 hover:opacity-100 transition-opacity duration-500">
                  <div className="bg-pcna-green relative overflow-hidden">
                    <img
                      src="/Pictures/eventaug.jpeg"
                      alt="2026 US Global Conference"
                      className="w-full h-auto object-contain grayscale-[40%]"
                    />
                    <div className="absolute top-6 left-6">
                      <span className="px-3 py-1 bg-gray-500 text-xs font-bold uppercase rounded-full shadow-sm">
                        PAST EVENT
                      </span>
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex-shrink-0 h-auto w-auto px-3.5 py-2.5 bg-pcna-light rounded-xl flex flex-col items-center justify-center border border-pcna-green/20 shadow-sm self-center">
                        <span className="text-pcna-green font-bold text-xl leading-none whitespace-nowrap">
                          21-22
                        </span>
                        <span className="text-pcna-green text-xs font-bold uppercase mt-1">
                          AUG
                        </span>
                      </div>
                      <div>
                        <p className="text-pcna-green font-bold text-base sm:text-lg md:text-xl">
                          Baltimore, Maryland
                        </p>
                        <p className="text-base sm:text-lg md:text-xl text-gray-500 font-bold">
                          Johns Hopkins Medical Campus
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-600 leading-relaxed mb-6 text-base sm:text-lg md:text-xl font-bold">
                      Join a prestigious gathering of nursing leaders and innovators to explore new
                      frontiers in global healthcare delivery.
                    </p>
                    <div className="grid grid-cols-3 gap-3 w-full">
                      <button
                        type="button"
                        onClick={openProgram}
                        className="w-full text-center px-2 py-3 border-2 border-pcna-green text-pcna-green font-bold rounded-md hover:bg-pcna-green hover:text-white transition-all text-sm uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer"
                      >
                        Program
                      </button>
                      <button
                        type="button"
                        onClick={() => setPanelOpen(true)}
                        className="w-full text-center px-2 py-3 border-2 border-pcna-green text-pcna-green font-bold rounded-md hover:bg-pcna-green hover:text-white transition-all text-sm uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer"
                      >
                        Panel
                      </button>
                      <button
                        type="button"
                        onClick={() => setWorkshopOpen(true)}
                        className="w-full text-center px-2 py-3 border-2 border-pcna-green text-pcna-green font-bold rounded-md hover:bg-pcna-green hover:text-white transition-all text-sm uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer"
                      >
                        Workshop
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-10">
                <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-pcna-green">
                  <h3 className="font-heading text-xl font-bold text-gray-800 mb-6 uppercase tracking-wider border-b pb-3">
                    Upcoming Events
                  </h3>
                  <ul className="space-y-6">
                    <li>
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 text-center pt-1">
                          <span className="block text-xl font-bold text-pcna-green leading-none">
                            07
                          </span>
                          <span className="block text-[10px] uppercase font-bold text-gray-500 mt-1">
                            JAN 27
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-base sm:text-lg md:text-xl text-gray-800 leading-snug">
                            Accra 2027 G-DNA Global Health Conference
                          </h4>
                          <p className="text-base sm:text-lg md:text-xl text-gray-500 mt-1 font-bold">
                            Accra, Ghana
                          </p>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-gray-400">
                  <h3 className="font-heading text-xl font-bold text-gray-500 mb-6 uppercase tracking-wider border-b pb-3">
                    Past Events
                  </h3>
                  <ul className="space-y-6 opacity-75 hover:opacity-100 transition-opacity">
                    <li>
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 text-center pt-1">
                          <span className="block text-xl font-bold text-gray-500 leading-none">
                            21
                          </span>
                          <span className="block text-[10px] uppercase font-bold text-gray-400 mt-1">
                            AUG 26
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-base sm:text-lg md:text-xl text-gray-600 leading-snug">
                            Baltimore 2026 US Global Conference
                          </h4>
                          <p className="text-base sm:text-lg md:text-xl text-gray-400 mt-1 font-bold">
                            Past Archive
                          </p>
                        </div>
                      </div>
                    </li>
                    <li>
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 text-center pt-1">
                          <span className="block text-xl font-bold text-gray-500 leading-none">
                            01
                          </span>
                          <span className="block text-[10px] uppercase font-bold text-gray-400 mt-1">
                            JAN 26
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-base sm:text-lg md:text-xl text-gray-600 leading-snug">
                            Global Health Conference (January 2026)
                          </h4>
                          <p className="text-base sm:text-lg md:text-xl text-gray-400 mt-1 font-bold">
                            Past Archive
                          </p>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <RegistrationModal open={regOpen} onClose={() => setRegOpen(false)} />
      <ProgramModal open={programOpen} onClose={closeProgram} />
      <GalleryModal
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="Panel"
        images={PANEL_IMAGES}
      />
      <GalleryModal
        open={workshopOpen}
        onClose={() => setWorkshopOpen(false)}
        title="Workshop"
        images={WORKSHOP_IMAGES}
      />
    </section>
  )
}
