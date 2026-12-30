import { useEffect, useRef, useState } from 'react'
import { WHOVA_AGENDA_URL, WHOVA_HOST } from '../lib/whovaAgenda'

const MIN_HEIGHT = 750

type WhovaMessage = {
  agenda_widget_height?: number
  agenda_widget_scrollpos?: number
}

function parseWhovaMessage(data: unknown): WhovaMessage | null {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as WhovaMessage
    } catch {
      return null
    }
  }
  if (data && typeof data === 'object') return data as WhovaMessage
  return null
}

export function WhovaAgendaEmbed() {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(MIN_HEIGHT)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!event.origin.startsWith(WHOVA_HOST)) return
      const message = parseWhovaMessage(event.data)
      if (!message) return
      if (typeof message.agenda_widget_height === 'number' && message.agenda_widget_height > 0) {
        setHeight(Math.max(MIN_HEIGHT, Math.ceil(message.agenda_widget_height)))
      }
      if (
        typeof message.agenda_widget_scrollpos === 'number' &&
        message.agenda_widget_scrollpos > 0
      ) {
        window.scrollTo({ top: message.agenda_widget_scrollpos })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  useEffect(() => {
    if (!loaded) return undefined
    const iframe = iframeRef.current
    if (!iframe) return undefined

    const postScroll = () => {
      iframe.contentWindow?.postMessage(
        JSON.stringify({
          agendaWidgetScrollTop: iframe.getBoundingClientRect().top,
          parentWidgetScrollPos: window.scrollY,
        }),
        WHOVA_HOST,
      )
    }

    postScroll()
    const timer = window.setInterval(postScroll, 500)
    return () => window.clearInterval(timer)
  }, [loaded])

  return (
    <div className="w-full">
      {!loaded && (
        <p className="mb-3 text-sm font-bold text-gray-500" role="status">
          Loading the conference agenda…
        </p>
      )}
      <iframe
        ref={iframeRef}
        title="Ghana 2027 conference agenda"
        src={WHOVA_AGENDA_URL}
        width="100%"
        height={height}
        className="block w-full bg-white"
        style={{ border: 0, minHeight: MIN_HEIGHT }}
        onLoad={() => setLoaded(true)}
      />
      <p className="mt-3 text-right text-xs text-gray-500">
        Powered by{' '}
        <a
          href={WHOVA_HOST}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-gray-700 hover:text-pcna-green"
        >
          Whova
        </a>
        {' · '}
        <a
          href={WHOVA_AGENDA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-pcna-green underline underline-offset-2"
        >
          Open agenda in a new tab
        </a>
      </p>
    </div>
  )
}
