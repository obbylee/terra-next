# 🚀 Terra Next

A robust and scalable API built with **Next.js API Routes**, Zod, and Prisma, designed to manage information about various spaces, their features, and user interactions. This API serves as the backbone for a platform focused on discovering and exploring places.

## ✨ Features

- **RESTful API Endpoints**: Comprehensive routes for managing users, authentication, and various "spaces" (e.g., parks, historical sites, attractions), powered by Next.js API Routes for seamless integration within a Next.js application.
- **Database Management**: Utilizes Prisma ORM for efficient and type-safe database interactions.
- **Authentication & Authorization**: Secure user authentication workflows.
- **JSON Schema Validation**: Robust input validation using Zod schemas.
- **Fast Development Environment**: Powered by Bun for quick installations and rapid iteration.
- **Built-in OpenAPI Documentation (Planned Integration)**: While the previous Hono setup offered direct OpenAPI integration, Next.js API Routes typically require a dedicated library (e.g., `next-swagger-doc`) or a custom solution for generating interactive API documentation. This will be integrated as a future enhancement.

## 🛠️ Technologies Used

- **Framework**: [Next.js](https://nextjs.org/) (specifically [API Routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) or [Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers) if using the App Router)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Database**: PostgreSQL (or your chosen relational DB)
- **Schema Validation**: [Zod](https://zod.dev/)
- **Runtime/Package Manager**: [Bun](https://bun.sh/)
- **Containerization**: [Docker](https://www.docker.com/) / [Docker Compose](https://docs.docker.com/compose/)

## 🚀 Getting Started

Follow these steps to get the Terra Next API running locally on your machine.

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js (LTS recommended)**: Next.js runs on Node.js. While Bun is used for development, Node.js is the underlying runtime. Use `nvm` or `nvm-windows` for easy management. [Installation Guide](https://nodejs.org/en/download/package-manager)
- **Bun**: [Installation Guide](https://bun.sh/docs/installation)
- **Docker & Docker Compose**: [Installation Guide](https://docs.docker.com/get-docker/)

### Installation

1.  **Clone the Repository:**

    ```bash
    git clone [https://github.com/obbylee/terra-next.git](https://github.com/obbylee/terra-next.git)
    cd terra-next
    ```

2.  **Install Dependencies:**
    ```bash
    bun install
    ```
    _Note: If you prefer to use npm, you can run `npm install` instead. Bun will still be available as a runtime._

### Environment Variables

The project uses environment variables for configuration (e.g., database connection).

1.  **Create your local `.env` file:**
    Copy the example environment file and rename it.
    ```bash
    cp .env.example .env
    ```
2.  **Configure `.env`:**
    Open the newly created `.env` file and fill in the necessary values. Pay close attention to `DATABASE_URL` for your local PostgreSQL setup and any API keys if applicable.

    Example `.env` content (refer to `.env.example` for full details):

    ```env
    # Database Configuration
    DATABASE_URL="postgresql://user:password@localhost:5432/yourdb_name?schema=public" # Adjust user, password, port, db_name
    # JWT Secret for Authentication
    JWT_SECRET="your_super_secret_key_here" # Recommended for authentication
    # ... other environment variables (e.g., API_BASE_URL)
    ```

### Database Setup

This project uses Docker Compose to run a local PostgreSQL database.

1.  **Start the Database Container:**
    Navigate to the project root and run Docker Compose in detached mode.

    ```bash
    docker-compose up -d
    ```

    This will start a PostgreSQL container based on your `compose.yml` file.

2.  **Run Prisma Migrations:**
    Once the database container is running, apply the Prisma migrations to set up your database schema.

    ```bash
    bun run db:migrate
    ```

3.  **Generate Prisma Client:**
    After migrations, generate the Prisma client code. This step creates the necessary files for your application to interact with the database in a type-safe manner.
    ```bash
    bun run db:generate # or 'bun prisma generate'
    ```
    If you have seed data to populate your database with initial records:
    ```bash
    bun run db:seed
    ```

### Running the Application

1.  **Start the Development Server:**
    ```bash
    bun run dev
    ```
    The Next.js development server will start running locally, typically on `http://localhost:3000`. This will serve both your API routes and any potential frontend pages.

## 📚 API Endpoints

**Next.js Route Handlers** are found under the `app/api` directory, using file-system based routing for HTTP methods.

Example paths based on common Next.js API routing conventions:

- `/api/users` - User management
- `/api/auth` - Authentication routes
- `/api/spaces` - Management of space records (create, read, update, delete)
- `/api/features` - Management of space features
- `/api/categories` - Management of space categories
- `/api/types` - Management of space types

For detailed request/response schemas and examples, you would typically refer to the code itself, or integrate a separate API documentation tool (see "Built-in OpenAPI Documentation" in Features).
