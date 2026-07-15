# Placement Prep AI

An early-stage project exploring how AI can make placement preparation more structured, personalized, and measurable.

> **Project status:** Planning. The repository currently contains the project brief and roadmap; the application has not been implemented yet.

## Vision

Placement preparation is spread across coding platforms, notes, aptitude resources, resumes, and interview feedback. Placement Prep AI aims to bring those activities into one focused workspace that helps a student decide what to practice next.

## Planned Features

- Personalized study plans based on a target role, timeline, and current skill level
- Coding, aptitude, computer science fundamentals, and interview practice tracks
- AI-generated questions, hints, explanations, and follow-up prompts
- Resume-aware mock interviews and answer feedback
- Progress tracking, revision reminders, and weak-area analysis
- A curated resource library with notes and practice links

## Proposed User Flow

1. Choose a target role and placement timeline.
2. Complete a short baseline assessment.
3. Receive a prioritized preparation plan.
4. Practice daily tasks and record results.
5. Review weak areas and adapt the next study cycle.

## Candidate Architecture

The implementation stack is still open. A practical first version could use:

- **Frontend:** Next.js or React
- **Backend:** FastAPI or Next.js server routes
- **Database:** PostgreSQL
- **AI layer:** A provider-agnostic LLM service with structured outputs
- **Authentication:** A managed OAuth provider
- **Deployment:** Vercel for the web app and a managed PostgreSQL service

## Roadmap

- [ ] Define the minimum viable product and user stories
- [ ] Design the data model and preparation taxonomy
- [ ] Build onboarding and baseline assessment
- [ ] Generate and track daily preparation plans
- [ ] Add question practice and answer feedback
- [ ] Add mock interviews and progress analytics
- [ ] Add automated tests, deployment, and contribution guidelines

## Repository Structure

The source layout will be documented here once implementation begins. A likely structure is:

```text
placement-prep-ai/
├── app/ or src/       # Application source
├── tests/             # Automated tests
├── docs/              # Product and architecture notes
├── .env.example       # Required environment variables
└── README.md
```

## Contributing

Ideas and early feedback are welcome. Open an issue describing the problem, proposed behavior, and why it would help placement candidates. Please avoid opening implementation pull requests until the initial architecture is committed.

## License

No open-source license has been selected yet. Until a license file is added, the repository remains all rights reserved by its owner.
