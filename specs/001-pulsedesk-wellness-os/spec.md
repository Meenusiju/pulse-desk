# Feature Specification: PulseDesk Corporate Wellness OS

**Feature Branch**: `001-pulsedesk-wellness-os`

**Created**: 2026-06-13

**Status**: Draft

**Input**: Corporate Wellness OS for Claude Certified Architect Foundation certification demo
— a context-aware platform connecting employee body data with calendar data to deliver
personalised wellness coaching and measurable HR analytics.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — AI Wellness Coach Conversation (Priority: P1)

An employee opens the Wellness Coach interface and has a personalised coaching conversation.
The coach greets them by name, references their actual readiness score and today's calendar
load, and proactively suggests specific wellness actions (step target adjustment, break
times) grounded in real data — not generic advice.

**Why this priority**: This is the core AI feature and the certification demo centrepiece.
Every other pillar feeds data into this experience. Without a compelling coach interaction,
the demo fails its primary purpose.

**Independent Test**: Open the coach interface for any of the three demo employees, type
"How am I doing today?", and receive a streaming response that references that employee's
specific readiness score and calendar appointments by name. Switching to a different employee
and asking the same question produces a meaningfully different response.

**Acceptance Scenarios**:

1. **Given** an employee opens the coach interface for the first time today,
   **When** the coach loads,
   **Then** the coach proactively retrieves the employee's current readiness score and
   presents a personalised morning briefing citing the actual score (e.g., "Your readiness
   is 61 today — Cruise mode") before the employee types anything.

2. **Given** an employee asks the coach "Should I push hard today?",
   **When** their readiness score is below 60,
   **Then** the coach recommends a lighter workload, references the actual score and the
   specific reason (e.g., low sleep hours), and proactively schedules a break — all in one
   streaming response.

3. **Given** an employee has sent 3 messages in previous sessions,
   **When** they return to the coach in a new session,
   **Then** the coach references context from previous interactions (e.g., "Yesterday you
   mentioned feeling stressed — how are you today?"), demonstrating conversation memory.

4. **Given** two different employees are each using the coach,
   **When** both ask "How am I doing today?",
   **Then** each receives a completely distinct response grounded in their own data, with
   no cross-contamination of personal health information between the two conversations.

---

### User Story 2 — Daily Readiness Dashboard (Priority: P2)

An employee starts their workday by checking their personal wellness dashboard. They see
their Recovery & Readiness Score (0–100), a Push / Cruise / Protect daily mode, a summary
of today's calendar gaps, and automatic break suggestions already placed in their schedule.

**Why this priority**: The dashboard is the daily entry point that drives employee
engagement. A compelling readiness score with calendar-aware suggestions demonstrates the
"Apple Health meets your calendar" core value proposition without requiring any AI
interaction.

**Independent Test**: Load the dashboard for any seeded employee, verify the readiness
score is computed from their seeded health metrics, and confirm that at least one calendar
gap is identified with a break suggestion — all without interacting with the AI coach.

**Acceptance Scenarios**:

1. **Given** an employee opens the dashboard,
   **When** the page loads,
   **Then** they see a prominent 0–100 readiness score with a colour-coded label
   (Push / Cruise / Protect), a component breakdown (sleep quality, HRV trend, calendar
   load), and today's recommended step target — all personalised to their profile.

2. **Given** an employee's calendar has three back-to-back meetings in the morning,
   **When** the dashboard analyses their schedule,
   **Then** it identifies the first 15+ minute gap after the meetings and displays it as
   a suggested break slot with a recommended activity (e.g., "12:28 pm — 12-min walk").

3. **Given** an employee switches the dashboard to a different demo profile,
   **When** the new profile loads,
   **Then** the readiness score, component breakdown, and calendar gaps all reflect the
   new employee's data, with no residual data from the previous employee visible.

---

### User Story 3 — Activity & Health Tracking (Priority: P3)

An employee views their personal activity metrics for the day and week: adaptive step
progress toward a goal calibrated to their recovery state, hydration progress, screen-break
compliance, and mood. They can log a mood check-in with a single tap.

**Why this priority**: Activity tracking is the daily engagement loop that makes the platform
sticky. It also feeds data into the readiness score and AI coach, completing the data
pipeline.

**Independent Test**: Load the activity page for a seeded employee and verify that steps,
hydration, screen breaks, and mood are all displayed with their seeded values. Log a mood
check-in and confirm the new value appears immediately.

**Acceptance Scenarios**:

1. **Given** an employee views their activity page,
   **When** their readiness score is low (below 60),
   **Then** their step target displayed is lower than their baseline goal, with a visual
   indicator explaining the adjustment (e.g., "Target reduced: recovery day").

2. **Given** an employee's screen time has exceeded 90 minutes without a break,
   **When** they view the activity page,
   **Then** a visual alert highlights the screen-break status as overdue, distinct from
   a compliant status.

3. **Given** an employee taps the mood check-in,
   **When** they select a mood level (1–5 scale),
   **Then** the selected mood is stored and reflected immediately in their activity
   summary for that day.

---

### User Story 4 — Team Challenges & Leaderboard (Priority: P4)

An employee views the active team challenges, sees their department's ranking on the
leaderboard, and understands how many points they have earned and what rewards those points
unlock. The department with the highest engagement wins a team prize.

**Why this priority**: Social accountability drives 3–4× higher participation than
individual nudges. This pillar makes wellness a team culture, not a personal compliance
requirement.

**Independent Test**: Load the challenges page and confirm at least two active challenges
are displayed with leaderboard rankings for each seeded employee's department. Points and
rewards are visible without any AI interaction.

**Acceptance Scenarios**:

1. **Given** an employee views the challenges page,
   **When** a department step race is active,
   **Then** they see their department's current rank, total steps, and the percentage gap
   to the leading department — updated to reflect seeded data.

2. **Given** an employee has accumulated 3,500 points,
   **When** they view the rewards catalogue,
   **Then** the "Shopping Voucher" reward (3,500 pts) is shown as redeemable and higher-
   cost rewards (e.g., "Extra Leave Day" at 5,000 pts) are shown as locked with the points
   gap displayed.

3. **Given** a company-wide hydration challenge is running,
   **When** an employee views the challenges page,
   **Then** they see both the individual leaderboard and the overall company participation
   rate as a percentage.

---

### User Story 5 — HR Intelligence Dashboard (Priority: P5)

An HR manager views anonymised team wellness analytics: department-level engagement rates,
burnout risk heatmap, attrition early-warning signals, and an ROI summary estimating the
financial value of the wellness programme to date.

**Why this priority**: HR analytics is the business case closer — it proves ROI to the
budget holder. It is last in priority because it depends on employee data from stories 1–4,
and it contains no real-time AI interaction for the demo.

**Independent Test**: Load the HR dashboard and verify that all metrics are displayed
using seeded aggregate data, with no individual employee names or IDs visible anywhere
on the page.

**Acceptance Scenarios**:

1. **Given** an HR manager views the dashboard,
   **When** the page loads,
   **Then** they see department-level engagement rates as percentages, a burnout risk
   heatmap coloured by risk level, and an estimated annual saving from sick day reduction
   — all computed from anonymised seeded aggregates.

2. **Given** a department has declining wellness engagement over 4 consecutive weeks,
   **When** the burnout heatmap renders,
   **Then** that department is visually flagged as elevated risk (amber or red colouring)
   with an estimated weeks-until-problem indicator.

3. **Given** an HR manager views the ROI summary,
   **When** the summary loads,
   **Then** they see a line-item breakdown of estimated savings (sick day reduction,
   attrition reduction, presenteeism recovery) totalling to a net ROI multiplier
   (e.g., "7.7× return on investment") — all clearly marked as estimates.

---

### Edge Cases

- What happens when a demo employee's readiness score is exactly 50 (boundary between
  Cruise and Protect)? The system MUST display the lower mode (Protect) at tie.
- What happens when the coach is asked a question unrelated to wellness (e.g., "Write me
  a poem")? The coach MUST redirect to wellness topics without refusing rudely.
- What happens when the same employee is opened in two browser tabs simultaneously?
  Both tabs MUST reflect the same data; no duplication of break suggestions.
- What happens when a calendar has zero gaps (back-to-back meetings all day)? The
  dashboard MUST display a "No suitable gaps today" message rather than an empty panel.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST display a personalised 0–100 readiness score for each
  employee, computed from sleep quality, HRV trend, and today's calendar meeting density.
- **FR-002**: The system MUST identify free calendar slots of 15 minutes or longer between
  scheduled meetings and surface them as wellness break opportunities.
- **FR-003**: The AI wellness coach MUST retrieve the employee's current readiness score
  as its first action in every new conversation, before generating any response.
- **FR-004**: The AI coach MUST stream its responses — the first word MUST appear within
  5 seconds of the employee sending a message.
- **FR-005**: The AI coach MUST retain conversation history per employee across multiple
  sessions, recalling context from prior interactions.
- **FR-006**: The system MUST support switching between three distinct demo employee
  profiles, with all data (score, history, chat) updating immediately to reflect the
  selected employee.
- **FR-007**: The activity tracker MUST display adaptive step goals that are automatically
  reduced when the employee's readiness score is below 60.
- **FR-008**: Employees MUST be able to log a mood check-in (5-point scale) from the
  activity page with a single interaction.
- **FR-009**: The challenges page MUST display at least two active team challenges with
  a ranked leaderboard showing each demo department's position.
- **FR-010**: The rewards catalogue MUST display which rewards are redeemable at the
  current employee's point balance and which are locked, with the gap shown.
- **FR-011**: The HR dashboard MUST display only anonymised, department-level aggregates —
  no individual employee names, IDs, or identifiable health data may appear.
- **FR-012**: The HR dashboard MUST include an ROI summary with line-item saving estimates
  and a net ROI multiplier, clearly labelled as estimates.
- **FR-013**: All four wellness tool capabilities (fetch readiness, schedule break, send
  notification, get team summary) MUST be accessible to external systems via a standard
  tool protocol — not just the internal chat interface.
- **FR-014**: The system MUST be fully operational using pre-loaded demo data with no
  dependency on external health device APIs or calendar service credentials.

### Key Entities

- **Employee**: A demo user with a profile (name, department, role, chronotype, dietary
  preferences). Has one readiness score per day. Has one conversation history with the
  coach. Has one set of daily activity metrics.
- **ReadinessScore**: A daily 0–100 aggregate for one employee. Components: sleep score,
  HRV score, calendar load score. Has a mode label (Push / Cruise / Protect) and a
  recommended step target.
- **CalendarEvent**: A scheduled meeting or appointment for one employee. Has start time,
  end time, and title. Used to detect gaps and compute calendar load.
- **CalendarGap**: A derived entity — a free slot between CalendarEvents lasting 15+
  minutes. Has start time, duration, and a suggested wellness activity.
- **ActivityMetrics**: Daily totals for one employee: steps taken, step target, hydration
  units, screen time minutes, break compliance status, mood (1–5).
- **TeamChallenge**: A time-bounded competition with a type (step race, hydration month,
  streak), a scope (company-wide or department), a leaderboard of participants,
  and a prize.
- **RewardCatalogueItem**: A redeemable reward with a point cost, name, and description.
  Examples: extra leave day, shopping voucher, gym session, lunch credit.
- **DepartmentWellnessAggregate**: Anonymised weekly rollup for one department. Fields:
  engagement rate (%), average readiness score, burnout risk level, participation rate
  in active challenges.
- **WellnessNotification**: A message sent to an employee (or simulated-sent in demo mode)
  with a type (break reminder, challenge update, coach nudge) and a channel
  (in-app, email simulation, Slack simulation).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A demo observer can switch between all three employee profiles and receive
  a distinct, data-grounded coach response within 10 seconds for each — with no session
  setup required.
- **SC-002**: The first streaming token from the AI coach appears within 5 seconds of
  the employee submitting a message, measured from message send to first character
  rendered.
- **SC-003**: All six platform sections (dashboard, activity, challenges, coach, HR
  dashboard, notifications) are navigable and render correctly for all three demo
  employees with zero loading errors.
- **SC-004**: At least four distinct wellness tool capabilities are accessible to an
  external system (not just the chat UI), demonstrable within the demo session.
- **SC-005**: Switching between demo employees in the coach interface shows different
  conversation histories, proving per-employee memory isolation — verifiable within
  30 seconds of the demo.
- **SC-006**: The HR dashboard renders zero identifiable employee data — confirmed by
  visual inspection: no names, no individual IDs, no single-person data points.
- **SC-007**: The application deploys successfully to a public URL (Vercel) and all six
  sections function correctly at that URL, with the AI coach streaming from a real
  LLM — not a mock.
- **SC-008**: A certification evaluator can observe the system prompt, tool call payloads,
  and streaming responses in the browser developer tools, confirming tool use, streaming,
  and multi-agent orchestration are genuinely occurring — not simulated.

---

## Assumptions

- Demo data is pre-seeded for three employees: one in Engineering (high readiness), one in
  Marketing (medium readiness), and one in HR (low readiness with burnout indicators).
  This coverage allows the demo to show all three coaching modes (Push / Cruise / Protect).
- Calendar data is simulated for "today" as a fixed reference date, so the demo works
  identically regardless of when it is run.
- The wellness notification feature simulates delivery (logs to console or shows an in-app
  toast) rather than sending real emails or Slack messages — no external messaging service
  credentials are required.
- The rewards system shows point balances and catalogue items from seeded data — no real
  redemption or payment processing is involved.
- The HR ROI figures are estimates based on industry benchmarks from the PulseDesk
  proposal; they are labelled as estimates in the UI and are not calculated from real
  financial data.
- No authentication is required: the employee switcher in the top navigation bar serves
  as the identity selector for demo purposes.
- All six sections function on a single deployment with no external databases — storage
  for conversation memory uses a lightweight embedded store appropriate for the
  deployment platform.
