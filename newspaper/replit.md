# Overview

A full-stack news article generator application built with React, Express, and TypeScript. The application allows users to create news articles with image uploads and export them as PDF documents. It features a modern, responsive interface using shadcn/ui components and Tailwind CSS for styling.

## Final Features (Completed)
- Interactive Spanish news article creation form with real-time validation
- Image upload with drag & drop support and automatic resizing to 495x250px
- Live preview panel showing formatted article content
- Professional PDF generation with Times serif typography and 13.5pt body text
- Consistent image sizing maintaining proportions with clean white background
- Perfect alignment of author and date elements
- Downloadable PDF with professional formatting and layout

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state and React hooks for local state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite with development plugins for error handling and debugging

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints for file uploads and PDF generation
- **File Handling**: Multer for image upload processing with disk storage
- **PDF Generation**: PDFKit for creating downloadable PDF documents
- **Development**: Hot reload with Vite middleware integration

## Data Layer
- **Database**: PostgreSQL with Drizzle ORM
- **Connection**: Neon serverless database driver
- **Schema Management**: Drizzle Kit for migrations and schema definition
- **In-Memory Fallback**: Memory storage implementation for development/testing

## Form Management
- **Validation**: Zod schemas for type-safe form validation
- **Form Handling**: React Hook Form with Zod resolvers
- **File Uploads**: Custom image upload component with drag-and-drop support
- **Real-time Preview**: Live preview panel showing formatted article content

## Development Environment
- **Monorepo Structure**: Shared schema definitions between client and server
- **Path Aliases**: TypeScript path mapping for clean imports
- **Hot Reload**: Vite development server with Express middleware
- **Error Handling**: Runtime error modal for development debugging

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database queries and migrations

## UI Components
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-built component library with consistent styling
- **Tailwind CSS**: Utility-first CSS framework for styling

## File Processing
- **Multer**: Multipart form data handling for file uploads
- **PDFKit**: PDF document generation library

## Development Tools
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **Wouter**: Lightweight client-side routing

## Build and Development
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds