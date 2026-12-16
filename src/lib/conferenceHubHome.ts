/** Accra is UTC+0. The hub stays the homepage through the end of 9 January 2027. */
const CONFERENCE_HUB_HOME_UNTIL = Date.parse('2027-01-10T00:00:00Z')

export function isConferenceHubHome(now = Date.now()): boolean {
  return now < CONFERENCE_HUB_HOME_UNTIL
}
