import { createFileRoute } from '@tanstack/react-router'
import { PrepaidConferenceRegistrationPage } from '../pages/PrepaidConferenceRegistrationPage'

export const Route = createFileRoute('/ghana-2027/register/$token')({
  component: PrepaidConferenceRegistrationPage,
})
