import { createFileRoute } from '@tanstack/react-router'
import { ConferenceAgendaPage } from '../pages/ConferenceAgendaPage'

export const Route = createFileRoute('/conference-hub_/agenda')({
  component: ConferenceAgendaPage,
})
