# App Registration & Assessment - Blueprint

## Overview

### Problem statement
Officers in other departments are building apps with AI tools. IT has no single place to receive these apps, collect the details needed to judge them, and decide whether they are safe to deploy. This leads to chasing for information and slow decisions.

### Solution
A registration and assessment system. Officers submit their app's details and supporting documents. IT assessors go through a standard checklist and recommend an outcome. IT approvers make the final decision. Officers are emailed on every status change, and IT is emailed on every new submission.

---

## Validation approach

| # | Hypothesis | How we measure it | Success criteria |
|---|---|---|---|
| 1 | Officers find it quick and clear to register an app. | Track the steps from starting a registration to submitting it. Survey shown to the officer after they submit. | At least 80% of started registrations are submitted. "Easy to complete" rating averages 4 stars or more. |
| 2 | IT assessors find the submission details sufficient to assess without chasing for more information. | Survey shown to the assessor when they finish a checklist. Track how often "Changes required" is chosen. | At least 80% of assessors say the details were sufficient. |
| 3 | The system speeds up decisions. | Record submission and decision dates; summary page shows average days from submission to decision. | Average time to decision trends downward over time. |
| 4 | The system reduces back-and-forth clarifications. | Count submission rounds per app and the share of apps decided in the first round. | At least 70% of apps are decided in the first round. |

Tracked events: `registration_started`, `registration_submitted`, `assessment_started`, `assessment_recommended`, `decision_made`, `registration_resubmitted`.

Surveys: one for officers after submitting, one for assessors after finishing a checklist.

---

## Scope

### User Personas
- **Officer (submitter):** from another department. Wants to register an app and get a clear decision quickly.
- **IT Assessor:** reviews each submission against the checklist and recommends an outcome.
- **IT Approver:** makes the final deployment decision and sees the overall picture.

### User Stories
**Officer**
- Sign in with email and one-time code to register apps securely.
- Register an app with name, purpose, owning department, contact officer, link to code/app, data classification, types of data collected, third-party services used, intended users and numbers.
- Upload small supporting documents (PDF, Word, image).
- Save a draft and come back later.
- See the status of my apps and receive an email when the status changes.
- See IT's comments and edit and resubmit when changes are required.

**IT Assessor**
- See a list of all submitted apps filtered by status.
- Complete a standard checklist (pass / fail / not applicable, with comments per item).
- Recommend an outcome with a summary comment.
- Receive an email when a new app is submitted.

**IT Approver**
- Read checklist results and recommendation, then choose Approved for deployment, Approved with conditions, Changes required or Rejected.
- See a summary of apps per status and average days from submission to decision.
- See the history of each submission round.

### Statuses
Draft → Submitted → In review → Recommended → Approved / Approved with conditions / Changes required (back to officer, then resubmitted) / Rejected.

### Draft assessment checklist (fixed in the app; for IT to verify against CAAS vibe code policy and IM8)
**Security**
1. Sign-in and access control suit the app's users, and users can only see the data they should.
2. No passwords, keys or tokens are stored in the code or shared files.
3. All inputs are validated and the app is not open to common attacks.
4. Third-party libraries are from trusted sources and are kept up to date.
5. Error messages and logs do not expose sensitive information.

**Data protection**
1. The data classification declared matches the data the app actually handles.
2. Personal data is collected only where necessary, and its purpose is stated.
3. Data is stored and sent securely, in approved locations.
4. A retention and deletion approach for the data is defined.
5. Third-party services receive only data they are cleared for.

**Code quality**
1. The code is readable and maintainable, and its purpose is documented.
2. Automated checks pass (type checks, linting, tests where they exist).
3. The AI-generated code was reviewed by a person, and the owner can explain how the app works.
4. Dependencies are listed and the app builds cleanly.

**Infrastructure**
1. The hosting and deployment plan is on approved government platforms.
2. Backups and recovery are considered for the data stored.
3. The app has a named owner and support contact after deployment.
4. The expected number of users and load are reasonable for the setup.
5. Logging and monitoring are available to investigate issues.

### Edge Cases & Alternate Flows
- Visitors who are not signed in see only a landing page and sign-in.
- Officers see only their own apps. IT users see all apps.
- Documents: limit 250 KB per file, up to 5 per registration; others rejected with a clear message. Larger documents can be linked instead.
- Required fields must be filled before submitting; drafts can be incomplete.
- Changes required: officer edits and resubmits; earlier rounds, checklist results and comments are kept.
- Assessors cannot make the final decision; only approvers can.
- IT users cannot assess their own submissions.
- Email failures do not block the status change; an on-screen notice is shown.
- Data classification above Restricted/Sensitive Normal: the form warns and blocks submission.

---

## Third-Party APIs & Libraries
- **Postman (government email service):** sends status emails. Receives recipient email, subject and message text (app name, status, link). No other third-party services.

---

## Implementation Plan

| # | Task | Estimate |
|---|---|---|
| 1 | Set up data storage for apps, rounds, checklists, files | 3 min |
| 2 | Set up officer, assessor and approver roles | 2 min |
| 3 | Build registration form with drafts | 3 min |
| 4 | Add document upload and download | 3 min |
| 5 | Build "My apps" list and status page | 2 min |
| 6 | Build IT list of apps with status filter | 2 min |
| 7 | Build the checklist assessment screen | 3 min |
| 8 | Build recommendation and approver decision | 3 min |
| 9 | Add resubmission and round history | 2 min |
| 10 | Add email notifications | 2 min |
| 11 | Build the summary page (counts, average days) | 2 min |
| 12 | Add event tracking and the two surveys | 2 min |
| 13 | Landing page, branding, README update | 1 min |

**Total estimated time:** 30 minutes
