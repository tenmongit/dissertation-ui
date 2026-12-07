# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript + Vite, Redux Toolkit + RTK Query for global and async state, MSW (Mock Service Worker) as the mock REST API. Chosen by the user. Charting library, router and UI-kit choice are still open.

## Users

- **Primary: hospital IT architect / health-system architect (e.g. a clinic or the RK Ministry of Health).** They decide where patient data and computation should run across clinic edge nodes, the national cloud in Kazakhstan and foreign public clouds, without breaking data residency law, while keeping latency and cost acceptable.
- **Secondary: the researcher (thesis author).** Uses the same app to build experimental scenarios, run placement strategies and compare metrics for the master's thesis.
- **Audience at evaluation time:** the course instructor and committee of «Передовой FrontEnd» (Assignment 1), who watch a 5–7 minute demo and judge the architecture.

## Product Purpose

A web client for a data-and-computation placement simulator for hybrid medical systems. It lets a user describe a scenario (nodes, data objects, computational tasks), run placement strategies, and see where each data object and task lands and what that costs in money, latency and compliance.

Success: the user can explain, for a given scenario, why a hybrid placement meets data residency requirements at lower cost and comparable latency than "all local" or "all cloud", or see clearly where it does not.

## Positioning

Existing edge–cloud placement tools optimise latency, cost or SLA. This one treats **node jurisdiction** and **data sensitivity class** as first-class constraints. It also shows how de-identification, pseudonymisation and aggregation change a data object's class and therefore where it may go: raw records stay in Kazakhstan, derived data may leave.

## Operating Context

- Built as Assignment 1 of the master's course «Передовой FrontEnd» (Astana IT University, 7M06105). It must be a modular project-management/analytics SPA with modules for auth/profile, dashboard and analytics, project/task management, data visualization, and notifications/settings.
- Domain mapping: "projects" are **scenarios**, "tasks" are scenario entities (nodes, data objects, computational tasks), and analytics compares placement strategies.
- Later it serves as the interface to the thesis prototype (thesis task 5, planned Oct–Dec 2027). The real optimiser (Python, PuLP / OR-Tools MILP and a heuristic) does not exist yet.
- Deliverables around the app: GitHub repo, architecture diagram, project structure description, 5–7 page technical report, README, oral defense.
- Language of deliverables: all written materials (report, README, diagrams, code comments) are in **English**. The oral defense is in **Russian**. The technical report is submitted as **PDF**.

## Capabilities and Constraints

- Scenario management: CRUD for nodes (jurisdiction, capacity, resource cost, latency to users), data objects (sensitivity class: identifiable / pseudonymised / aggregated), and tasks (MIS workload, imaging analysis, AI training/inference, latency requirement).
- Run strategies: all local, all cloud, hybrid (jurisdiction-aware). In this assignment results come from the mock API and are demonstration-only. They are not the thesis model and must be labelled that way.
- Metrics: cost, mean and p95 latency, solve time, share of residency violations (compliance).
- Placement visualization by node and jurisdiction. Objective weights are configurable in settings.
- Notifications, e.g. run completed or residency violation detected, delivered across independent modules.
- Async states (loading / success / error) must be visible and demonstrable, including simulated errors.
- **Interface languages: Russian and English** with a switcher; Russian is the default. Canonical terms: локализация данных / data residency, юрисдикция узла / node jurisdiction, класс чувствительности / sensitivity class, размещение / placement.
- Undecided: user roles beyond a demo login, backend API contract with the future optimiser, deployment target.

## Evidence on Hand

- `CLAUDE.MD` (local only, not committed): thesis context (topic, hypothesis, model concepts, baselines: Wang 2025, Rac & Brorsson 2024, Massa 2025 EdgeWise).
- `Assingment 1.docx` (local only, not committed): assignment brief and grading.
- No real patient data, no real benchmark results, no users or testimonials. Data is synthetic only (Synthea-style or hand-made demo). Never present mock metrics as research findings.

## Product Principles

1. **Compliance is the hard line.** Residency violations are shown as violations, never averaged away into a score.
2. **Show the trade-off, not just the winner.** Cost, latency and compliance stay side by side for every strategy.
3. **Honest about the data.** Mock and synthetic results are labelled as such everywhere they appear.
4. **The architecture is part of the product.** Modules stay independent enough to demo and defend: each feature can be explained on its own.

## Accessibility & Inclusion

No product-specific requirement was established. Default target: WCAG 2.1 AA, bilingual RU/EN.
