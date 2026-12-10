# Boxime – Project-Specific Instructions

## Project Overview
Boxime is an anime discovery and personal watchlist web application.

### Technology Stack
- React
- TypeScript
- Vite
- CSS
- AniList API
- PostgreSQL (for user-related data)

### Main Pages
- DiscoveryPage: Anime discovery, searching, sorting, and browsing.
- WatchlistPage: Managing the user's anime watchlist.
- Other pages and components should follow the existing project architecture.

## Search Functionality Architecture

### SearchForm Component
- SearchForm is a reusable presentation component.
- It must not own the search logic or API requests.
- Its state and behavior should be controlled through props.
- Preserve its existing prop interface unless changes are necessary.

### Custom Hooks
- Extract reusable search state and behavior into custom hooks when appropriate.
- Avoid putting unrelated page-specific functionality into a shared hook.
- Only share logic that genuinely needs to be reused.
- Keep page-specific behavior inside the respective page components.

### DiscoveryPage
- Preserve all existing search functionality.
- Avoid breaking pagination, infinite scrolling, sorting, modal behavior, and watchlist integration.
- Refactor incrementally rather than rewriting the entire page.

### WatchlistPage
- Implement search functionality using the existing SearchForm component.
- Reuse shared search logic where appropriate.
- Keep watchlist-specific filtering and management separate from AniList search functionality.

### WatchlistController
- Inspect its existing implementation and determine its intended responsibility.
- Fix its integration with SearchForm.
- Avoid maintaining duplicate query state if the parent page or a custom hook already manages it.

## Important Implementation Rules
1. Inspect the existing files before making changes.
2. Understand the current data flow and component relationships.
3. Do not assume that all DiscoveryPage state belongs in a shared hook.
4. Do not duplicate existing API functions unnecessarily.
5. Preserve existing functionality.
6. Make changes incrementally.
7. Explain the reasoning behind architectural changes.
8. Do not remove or replace existing functionality without permission.