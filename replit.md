# Overview

This is a Pterodactyl Telegram Bot System - a comprehensive automation platform that combines a Telegram bot for server software installation with a Next.js admin dashboard for bot management. The system uses Mastra framework for building AI-powered agents and workflows, enabling sophisticated automated installations and monitoring of Pterodactyl Panel, Wings, WHM/cPanel, Windows OS, and various themes.

The repository consists of three main components:
1. A Telegram bot (`/bot`) that handles installation automation, quota management, and system monitoring
2. A Next.js verification dashboard (`/next-app`) for managing and authenticating multiple bots
3. A Mastra-based agent system (`/src`) for orchestrating complex AI workflows and interactions

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Next.js Dashboard (Next.js 14 + TypeScript + React 18)**
- Server-side rendered React application using Next.js App Router
- Tailwind CSS for styling with custom component library (buttons, cards, inputs)
- TypeScript for type safety across the frontend
- Client-side state management through React hooks and Next.js navigation

## Backend Architecture

**Telegram Bot Service (Node.js + ES Modules)**
- Built using `node-telegram-bot-api` for Telegram integration
- Modular architecture with separate utilities for logging, system checking, and monitoring
- Child process spawning for executing system-level installation scripts
- JSON-based quota management system stored in `quota.json`
- Asynchronous event-driven architecture for handling bot commands and callbacks

**Mastra Agent Framework**
- TypeScript-based AI agent orchestration using `@mastra/core`
- Workflow engine for complex multi-step processes with suspend/resume capabilities
- Integration with OpenAI, Anthropic, and other LLM providers
- Support for both streaming and non-streaming agent interactions
- Memory system with conversation history and semantic recall
- Tool-based extensibility for custom functions and API integrations

**API Routes (Next.js API Routes)**
- RESTful endpoints for bot verification (`/api/verify`)
- Activity logging endpoint (`/api/log_bot_activity`)
- JWT-based authentication with HTTP-only cookies
- Prisma ORM integration for database operations

## Data Storage Solutions

**Primary Database (PostgreSQL with Prisma)**
- Prisma as the ORM layer for type-safe database access
- Schema designed for user authentication, bot registration, and activity tracking
- Support for `pgvector` extension for semantic search capabilities

**Alternative Storage Options**
- LibSQL support via `@mastra/libsql` for local/embedded databases
- Upstash Redis integration for serverless deployments
- In-memory storage option for development

**State Management**
- JSON files for quota tracking (`quota.json`)
- Snapshot-based workflow state persistence
- Thread-based memory scoping for conversational context

## Authentication & Authorization

**JWT-based Authentication**
- Token generation using `jsonwebtoken` library
- Bcrypt password hashing with salt rounds
- HTTP-only cookies for secure token storage
- 7-day token expiration with automatic refresh
- Environment variable validation for JWT_SECRET (fails fast if missing)

**Bot Verification System**
- Website-based verification before bot initialization
- Bot token, bot ID, and owner ID validation
- Automatic shutdown if verification fails
- Activity logging for audit trails

**Authorization Levels**
- Owner: Unlimited quota access
- Regular users: Quota-limited access
- Bot-specific permissions and status management

## External Dependencies

**Third-Party Services**
- **Telegram Bot API**: Core messaging and command handling via `node-telegram-bot-api`
- **OpenAI/Anthropic**: LLM providers for agent reasoning and text generation
- **Inngest**: Workflow execution engine with durable execution guarantees
- **PostgreSQL**: Primary relational database (when not using LibSQL/Upstash)
- **Vercel AI SDK**: Optional integration for streaming chat interfaces

**External APIs**
- Weather API integration example (`wttr.in`) for demonstration
- WhatsApp Business API support for messaging workflows
- Slack Web API via `@slack/web-api` for notifications

**Development Tools**
- **Mastra CLI**: Development server and build tooling (`mastra dev`, `mastra build`)
- **Prettier**: Code formatting with TypeScript support
- **TypeScript**: Type checking and compilation
- **tsx**: TypeScript execution for development
- **Prisma CLI**: Database schema management and migrations

**Infrastructure**
- Node.js 20.9.0+ required
- Linux server (Ubuntu 20.04+) for production deployment
- Domain name for Next.js website hosting
- SSL certificates for production security

**Monitoring & Logging**
- Pino logger for structured logging
- Custom logger implementation for bot activities
- File-based log rotation (daily log files)
- Real-time system monitoring (CPU, RAM, disk usage)

**Database Migrations**
- Prisma migration system for schema versioning
- Support for both push and migration workflows
- Prisma Studio for database inspection