# Product Development: Learn Frontend with Hareesh

Act as a Senior Frontend Engineer, Frontend Architect, and Product Designer.

Build a hands-on frontend engineering practice platform called **Learn Frontend with Hareesh**.

The existing project folder is `Learn Frontend with Hareesh`.

First inspect the existing repository and understand its framework, dependencies, and current implementation before making changes.

## 1. Core Product Objective

This is NOT a beginner learning platform, tutorial website, theoretical documentation platform, or course management system.

It is a practical frontend engineering challenge platform designed for developers with 3–4+ years of experience.

The target users already understand JavaScript, TypeScript, React, Next.js, CSS, and frontend fundamentals.

They want to improve their practical engineering skills by solving challenging frontend problems.

The platform should focus exclusively on:

- Hands-on frontend challenges.
- Machine coding problems.
- Complex UI implementation.
- React component development.
- Frontend architecture implementation.
- State management challenges.
- Performance optimization challenges.
- Real-world application features.
- Multiple implementation approaches.
- Working code solutions.

Do not create theoretical learning chapters, beginner tutorials, courses, lengthy explanations, or unrelated learning management features.

The only written content should be what is necessary to understand and implement each challenge.

## 2. Technology Stack

Use:

- Next.js with App Router.
- TypeScript.
- Tailwind CSS.
- Shadcn UI.
- Lucide React.
- Monaco Editor or CodeMirror.
- Sandpack for React coding environments.
- Zustand or React Context for application state.
- LocalStorage for persistence.
- Zod for validation.

Use existing project dependencies where possible.

## 3. Main Application Structure

Build a clean developer-focused application with a left sidebar.

Sidebar:

- Dashboard.
- Basic.
- Intermediate.
- Advanced.
- Bookmarks.
- Completed Problems.
- Settings.

Basic, Intermediate, and Advanced must be expandable.

Each category should contain customizable subcategories.

Example:

Basic:
- Search & Autocomplete
- UI Components
- Forms
- Lists & Tables
- Interactive Components

Intermediate:
- Complex Components
- State Management
- Data Fetching
- Real-Time UI
- Drag & Drop
- Performance

Advanced:
- Frontend Architecture
- Scalable Components
- Virtualization
- Real-Time Systems
- Complex State Management
- Browser Performance
- Large-Scale Applications

Do not restrict users to these predefined categories.

Users must be able to add, rename, edit, reorder, and delete categories and subcategories.

## 4. Challenge Listing Page

When a user selects a category, display its available challenges.

Each challenge should show:

- Problem title.
- Short problem description.
- Difficulty: Easy, Medium, Hard.
- Estimated completion time.
- Relevant tags.
- Completion status.
- Bookmark status.

Include search and filters.

Keep the UI minimal and developer-focused.

Do not use unnecessary cards or decorative dashboard elements.

## 5. Challenge Details Page

Every challenge must have a dedicated page.

Structure:

### Problem Statement

A concise description of what the developer needs to build.

### Requirements

List the expected functionality.

For example, a Search Autocomplete challenge:

- Input field.
- Search suggestions.
- Debouncing.
- Keyboard navigation.
- Loading state.
- Empty state.
- Error state.
- Clear search.
- Highlight matching text.

### Acceptance Criteria

Define the expected behavior so users can test their implementation.

### Playground

An integrated coding environment where users can implement the challenge.

### Solutions

A separate section that remains hidden until the user chooses to reveal it.

Allow multiple solutions for each challenge.

For example:

- Approach 1: Simple implementation using React state.
- Approach 2: Custom React hook.
- Approach 3: Optimized implementation with caching and reusable abstractions.

Each solution must contain:

- Approach name.
- Complete working code.
- Short explanation of the implementation.
- Advantages.
- Disadvantages.
- Performance considerations.
- When to use this approach.

Allow the user to switch between solutions without losing their own implementation.

Do not show solutions automatically when opening a problem.

## 6. Integrated Code Playground

The playground is a core product feature.

Integrate Sandpack for React challenges.

Provide:

- Monaco Editor or CodeMirror.
- React and TypeScript support.
- JSX and TSX.
- Multiple editable files.
- File explorer.
- Live preview.
- Console and error feedback where supported.
- Run functionality.
- Reset functionality.
- Copy code.
- Save code locally.
- Restore starter code.
- Resizable editor and preview.

Default project structure:

src/
  App.tsx
  index.tsx
  styles.css

Each challenge can have its own starter code.

When a user opens a challenge, load its corresponding starter project.

Save the user's implementation independently for each challenge in LocalStorage.

Reset must restore only the current challenge's original starter code.

For Next.js-specific challenges, investigate StackBlitz WebContainers or another suitable environment.

Clearly distinguish React Sandpack support from actual Next.js execution. Do not simulate unsupported Next.js execution.

Keep execution isolated. Do not use unrestricted eval() to execute user-provided code.

## 7. Challenge Categories and Initial Problems

Populate the application with meaningful initial challenges.

These are starting examples, not hardcoded limitations.

### BASIC

UI Components:
- Search Bar.
- Autocomplete.
- Debounced Input.
- Tabs Component.
- Accordion.
- Modal.
- Star Rating.
- Progress Bar.
- Tooltip.
- Dropdown.
- Multi-Select.

Forms:
- Dynamic Form.
- Form Validation.
- Multi-Step Form.
- OTP Input.

Lists and Tables:
- Pagination.
- Sortable Table.
- Filterable List.
- Infinite Scroll.

### INTERMEDIATE

Complex Components:
- Nested Comments.
- Nested File Explorer.
- Drag and Drop Kanban.
- Shopping Cart.
- Multi-Level Dropdown.
- Data Table with Filters.

State Management:
- Undo and Redo.
- Global State Manager.
- Custom Event Emitter.
- Custom React Hooks.
- State Persistence.

Real-Time UI:
- Chat Message Interface.
- Notification Center.
- Real-Time Search.
- Optimistic UI Updates.
- Activity Feed.

Performance:
- Infinite Scrolling with Virtualization.
- Debounced Search with Caching.
- Large List Rendering.
- Image Lazy Loading.

### ADVANCED

Frontend Architecture:
- Design a Scalable Component Library.
- Build a Reusable Form Engine.
- Build a Plugin-Based Architecture.
- Design a Scalable Dashboard.

Real-Time Systems:
- Chat Application.
- Notification Delivery Interface.
- Message Queue Simulator.
- Event-Driven UI Architecture.
- Collaborative Editor.

Advanced Components:
- Virtualized Data Grid.
- Advanced File Explorer.
- Spreadsheet-Like Interface.
- Rich Text Editor.
- Workflow Builder.

Performance and Optimization:
- Virtual DOM Renderer.
- Custom State Management Library.
- Large-Scale Data Rendering.
- Request Deduplication and Caching.
- Browser Resource Management.

For each problem, provide realistic requirements and a working starter project.

Do not populate problems with only titles and generic descriptions.

## 8. Solution Management

Solutions should be managed independently from the problem statement.

A challenge can contain multiple solutions.

Support:

- Add solution.
- Edit solution.
- Delete solution.
- Rename solution approach.
- Store code for multiple files.
- Store explanation and trade-offs.
- Set a preferred solution.

Users should be able to compare their implementation with different approaches.

Solutions should be hidden by default to preserve the hands-on experience.

## 9. Challenge Management

Users must be able to create their own challenges.

Create challenge fields:

- Title.
- Description.
- Category.
- Subcategory.
- Difficulty.
- Estimated time.
- Tags.
- Problem statement.
- Functional requirements.
- Acceptance criteria.
- Starter code.
- Solution approaches.
- Reference implementations.

Implement:

- Create.
- Edit.
- Delete.
- Duplicate.
- Bookmark.
- Mark completed.
- Mark incomplete.

Users should also be able to create new categories and subcategories.

## 10. Dashboard

Keep the dashboard simple.

Show:

- Total challenges.
- Completed challenges.
- Remaining challenges.
- Progress by difficulty.
- Recently attempted challenges.
- Continue practicing.
- Bookmarked challenges.

All values must come from actual challenge data.

Do not add course recommendations, study schedules, streaks, theoretical learning paths, or unnecessary analytics.

## 11. LocalStorage Persistence

Use LocalStorage for the first version.

Persist:

- Categories.
- Subcategories.
- Challenges.
- User code.
- Solutions.
- Bookmarks.
- Completion status.
- Recently opened challenges.

Create a centralized storage service.

Use versioned storage schemas and handle invalid data safely.

Prevent Next.js hydration mismatches by accessing browser storage only on the client.

Add settings:

- Export all data as JSON.
- Import JSON.
- Restore initial sample data.
- Reset all application data.

Use confirmation dialogs for destructive operations.

## 12. UI and UX

Design a modern developer-focused interface.

Design inspiration:

- Linear.
- Vercel.
- GitHub.
- Shadcn UI.
- Modern code playgrounds.

Requirements:

- Minimal UI.
- Clean typography.
- Collapsible sidebar.
- Dark and light themes.
- Responsive layout.
- Keyboard-friendly interactions.
- Proper spacing.
- Subtle borders.
- Fast navigation.
- Resizable coding workspace.

Avoid:

- Beginner-friendly educational illustrations.
- Excessive cards.
- Large colorful banners.
- Unnecessary gradients.
- Gamification.
- Course progress interfaces.
- Theoretical content pages.
- Unnecessary animations.

The challenge page and coding workspace should be the primary focus.

## 13. Development Checklist

### Phase 1: Foundation

- [x] Inspect existing project.
- [x] Configure application layout.
- [x] Configure Shadcn UI.
- [x] Build sidebar.
- [x] Build header.
- [x] Configure routing.
- [x] Implement dark and light themes.

### Phase 2: Categories and Challenges

- [x] Implement Basic, Intermediate, Advanced.
- [x] Implement category management.
- [x] Implement subcategory management.
- [x] Implement challenge listing.
- [x] Implement challenge CRUD.
- [x] Implement search and filters.
- [x] Implement difficulty labels.

### Phase 3: Challenge Workspace

- [x] Build challenge details page.
- [x] Display problem statements.
- [x] Display requirements.
- [x] Display acceptance criteria.
- [x] Integrate code editor.
- [x] Integrate Sandpack.
- [x] Implement live preview.
- [x] Implement reset functionality.
- [x] Implement per-challenge code persistence.
- [x] Implement error handling.

### Phase 4: Multiple Solutions

- [x] Implement solution tabs.
- [x] Keep solutions hidden by default.
- [x] Implement multiple approaches.
- [x] Display complete reference code.
- [x] Display approach explanations.
- [x] Display trade-offs.
- [x] Support solution management.
- [x] Allow comparison with user implementation.

### Phase 5: Progress and Persistence

- [x] Implement completion tracking.
- [x] Implement bookmarks.
- [x] Implement recently attempted challenges.
- [x] Implement dashboard statistics.
- [x] Implement LocalStorage persistence.
- [x] Implement JSON import/export.
- [x] Implement reset-to-default.

### Phase 6: Quality Assurance

- [x] Verify all CRUD operations.
- [x] Verify code execution.
- [x] Verify solution switching.
- [ ] Verify code persistence.
- [ ] Verify challenge reset.
- [ ] Verify browser refresh.
- [ ] Verify responsive layout.
- [x] Verify production build.
- [x] Fix TypeScript errors.
- [ ] Fix critical UI and functional bugs.

### Phase 7: Product Enhancements

- [x] Add keyboard-first global challenge search.
- [x] Track daily practice activity on the dashboard.
- [x] Add a local, per-challenge engineering self-review checklist.

## 14. Final Product Expectations

The finished application should let me:

1. Select Basic, Intermediate, or Advanced.
2. Browse practical frontend engineering problems.
3. Add my own categories and challenges.
4. Open a challenge and understand what to build.
5. Write React code inside the platform.
6. Run and test my implementation.
7. Save my code automatically.
8. Reveal multiple reference implementations.
9. Compare different implementation approaches.
10. Understand engineering trade-offs.
11. Bookmark and complete challenges.
12. Restore starter code whenever required.
13. Export and import all my data.

IMPORTANT:

The platform is exclusively focused on hands-on frontend engineering practice.

Do not introduce theoretical learning modules, tutorials, beginner courses, or unrelated features.

Start by inspecting the repository. Build the foundation first, then implement each phase. Ensure every feature works before moving forward.

Do not stop after building a static dashboard. Deliver a functional application.