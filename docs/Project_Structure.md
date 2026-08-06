# Project Structure

Detailed layout map of backend and frontend directories in **NexusReach AI**.

---

## 📂 Directories Layout

```bash
NexusReachAI/
├── .github/                       # GitHub workflow and issue templates
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   ├── feature_request.md
│   │   └── question.md
│   └── pull_request_template.md
├── backend/                       # FastAPI backend server
│   ├── api/                       # API router endpoints
│   ├── auth/                      # Placeholder for advanced auth (SSO/SAML)
│   ├── database/                  # SQLite connection and seeder
│   ├── middleware/                # Placeholder for CORS and rate-limit middleware
│   ├── models/                    # DB model declarations
│   ├── schemas/                   # Placeholder for Pydantic schemas
│   ├── services/                  # Gemini, RAG, and Memory integrations
│   ├── utils/                     # Auth and logging utilities
│   ├── workers/                   # Placeholder for celery/redis background workers
│   ├── tests/                     # Placeholder for pytests
│   ├── agent.py                   # Caspian client daemon thread listener
│   └── main.py                    # Entry point of server
├── docs/                          # Project documentation files
│   ├── images/                    # Placeholder screenshot images
│   ├── Architecture.md
│   ├── API.md
│   ├── Database.md
│   ├── AI_Workflow.md
│   ├── Installation.md
│   ├── Deployment.md
│   ├── User_Guide.md
│   ├── Admin_Guide.md
│   ├── Troubleshooting.md
│   ├── Project_Structure.md
│   └── Production_Checklist.md
├── frontend/                      # React SPA client
│   ├── public/                    # PWA files, icons, sitemaps
│   └── src/
│       ├── assets/                # Images and SVGs
│       ├── components/            # UI widgets and 3D canvases
│       ├── context/               # Language and user auth providers
│       ├── hooks/                 # Custom React hooks (placeholder)
│       ├── layouts/               # Dashboard layout frame wrapper
│       ├── lib/                   # Config libraries (placeholder)
│       ├── pages/                 # Routing pages (CRM, Analytics, Chat)
│       ├── services/              # Axios API service endpoints
│       ├── styles/                # index.css stylesheet
│       └── utils/                 # Frontend helpers (placeholder)
├── CHANGELOG.md                   # Platform updates history
├── CONTRIBUTING.md                # Open-source contributing guides
├── LICENSE                        # MIT License
├── README.md                      # Primary GitHub repository presentation
└── SECURITY.md                    # Vulnerability disclosures
```
