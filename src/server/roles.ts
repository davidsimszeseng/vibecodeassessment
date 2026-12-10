import type { Access } from '#/types/apps'

// IT staff who can assess apps (complete checklists and recommend an outcome).
const ASSESSOR_EMAILS = ['david_sim@caas.gov.sg']
// IT staff who make the final deployment decision.
const APPROVER_EMAILS = ['david_sim@caas.gov.sg']
// Recipients of "new app submitted" alerts.
export const ALERT_EMAILS = ['david_sim@caas.gov.sg']

export const getAccess = (email: string): Access => {
  const isAssessor = ASSESSOR_EMAILS.includes(email)
  const isApprover = APPROVER_EMAILS.includes(email)
  return { email, isAssessor, isApprover, isIT: isAssessor || isApprover }
}
