# Build and deployment automation

The backend connects source changes to runtime preparation, server-side configuration, and process management with PM2. The workflow provides a concrete record of the deployment automation alongside the API and real-time application.

## Reading this historical configuration

This document describes the automation preserved in the repository. GitHub Actions is disabled in this public publication copy; the workflow remains available as implementation evidence. No deployment was executed to prepare this documentation.

The workflow automates delivery on a preconfigured self-hosted runner. It does not provision the host. The repository does not establish the original server topology or supply a complete infrastructure-as-code definition. The diagrams show command flow and responsibilities, rather than a verified inventory of running infrastructure.

## Pipeline overview

```mermaid
flowchart LR
    Push["Push to main"] --> Actions["GitHub Actions"]
    Actions --> Runner["Self-hosted runner"]
    Runner --> Checkout["Checkout source"]
    Checkout --> NVM["Load nvm and select Node.js 16"]
    NVM --> Node["Set up Node.js 16.x and npm cache"]
    Node --> Script["npm run build:prod"]
    Script --> Tools["Prepare global runtime tools"]
    Tools --> Config["Copy host .env into workspace"]
    Config --> PM2["PM2 starts server.js"]
    PM2 --> Save["Save PM2 process list"]
    PM2 -.-> App["Express, Socket.IO and scheduled jobs"]
```

All deployment commands operate on the runner's host. No SSH transport, container build, or remote deployment stage is declared. The frontend and backend both use `self-hosted`, but that label alone does not establish whether they shared a physical server.

## Steps and source evidence

| Stage | Preserved behavior | Source |
| --- | --- | --- |
| Trigger and execution | A push to `main` starts the `build` job on `self-hosted`. | [GitHub Actions workflow](../.github/workflows/node.js.yml) |
| Checkout | `actions/checkout@v3` obtains the repository. | [Workflow](../.github/workflows/node.js.yml) |
| nvm preparation | Loads the host's nvm script, selects Node.js 16, and prints runtime path/version diagnostics. | [Workflow](../.github/workflows/node.js.yml) |
| Node setup | `actions/setup-node@v3` selects `16.x` with npm caching. | [Workflow](../.github/workflows/node.js.yml) |
| Global tools | `build:prod` removes global PM2, then installs `node-pre-gyp`, `webpack@4.29.3`, and `pm2@4.2.1` globally. | [npm scripts](../package.json) |
| Runtime settings | Copies `../.env` into the current workspace. | [npm scripts](../package.json) |
| Process launch | Runs `pm2 start server.js -f`, then `pm2 save`. | [npm scripts](../package.json), [server entry point](../server.js) |

Despite its name, `build:prod` does not compile or bundle the backend. It prepares tools and starts the JavaScript service. The checked-in workflow does not run `npm install` for project dependencies; those dependencies must already be supplied in the execution environment. The configured npm cache is not a dependency-installation step.

## Configuration and process sequence

```mermaid
sequenceDiagram
    participant G as GitHub Actions
    participant R as Self-hosted runner
    participant C as Host configuration
    participant P as PM2
    participant A as Backend process
    G->>R: Dispatch job after push to main
    R->>R: Checkout and configure Node.js
    R->>R: Prepare global tools
    R->>C: Read ../.env
    C-->>R: Copy into workspace as .env
    R->>P: Start server.js with force flag
    P->>A: Launch application
    R->>P: Save process list
```

The script's `&&` chain stops at a failing command. The sequence represents the successful command path; saving a PM2 process list does not itself verify application health or configure operating-system startup after a reboot.

## Host and application configuration

The script expects a preconfigured runner with nvm/Node.js, permission to modify global npm packages, project dependencies, and a private `.env` in the parent directory of the checkout. The checked-in workflow does not create that file or retrieve it from GitHub Actions secrets.

The application loads environment settings through its existing startup path. See [isolated environment configuration](configuration.md) and [the environment template](../.env.example) for variable names and sanitized examples. Firebase service-account material must be supplied privately as described there. Database connectivity and external provider access are runtime prerequisites, not services provisioned by this pipeline.

The [server entry point](../server.js) and [application setup](../app.js) define the API, real-time behavior, and startup dependencies. PM2 provides process management; the workflow does not define a reverse proxy, TLS provisioning, database installation, or a complete server configuration.

## Scope of the automation

This is historical runtime and deployment automation. The workflow does not invoke automated tests, an application health check, or a rollback stage. Its introductory template comment mentions tests, but the executable steps above are the source of truth. The saved toolchain versions describe the implementation, rather than a current compatibility recommendation.

The deployment script changes global tools and launches processes on its host; it is documented here for understanding, not as a command to run on an unprepared workstation. Runtime validation and modernization remain separate work.

## Related documentation

- [Backend overview](../README.md)
- [Component architecture](component-architecture.md)
- [Frontend deployment automation](https://github.com/fastuller88/carpool-frontend-public/blob/main/docs/deployment.md)
