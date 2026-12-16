import { createFileRoute } from '@tanstack/react-router'
import { isConferenceHubHome } from '../lib/conferenceHubHome'
import { ConferenceHubPage } from '../pages/ConferenceHubPage'
import { HomePage } from '../pages/HomePage'

function HomeRoute() {
  return isConferenceHubHome() ? <ConferenceHubPage /> : <HomePage />
}

export const Route = createFileRoute('/')({
  component: HomeRoute,
})
