// Highlighted "2027 Conference" destination, shared by the main nav and the homepage
// hero. Deep-links to the Accra January 2027 conference card on the Events page.
export const CONFERENCE_2027_LINK = {
  to: '/events',
  hash: 'ghana-2027',
  label: '2027 Conference',
} as const

// Native 2027 Conference Hub page, used by the main nav "2027 Conference" button and
// the Accra 2027 card on the Events page.
export const CONFERENCE_HUB_LINK = {
  to: '/conference-hub',
  label: '2027 Conference',
} as const

export const CONFERENCE_AGENDA_LINK = {
  to: '/conference-hub/agenda',
  label: 'Agenda',
} as const
