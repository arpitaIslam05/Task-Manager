# Task Manager

A polished, beginner-friendly Kanban task manager built with Expo and React Native. The app organizes work across **Pending**, **Ongoing**, and **Done** boards, with drag-and-drop movement, deadline-aware styling, local reminders, comments, activity history, and persistent storage.

## Features

- Three fixed Kanban boards: Pending, Ongoing, and Done
- Add tasks with a title, description, assignee, required time, deadline, priority, status, and reminder
- Drag and drop cards between boards
- Accessible status buttons as an alternative to dragging
- Board view and deadline-sorted list view
- Deadline-aware card colors for overdue, urgent, upcoming, and completed tasks
- Green styling for completed tasks
- Task details screen with full task information
- Comments and automatic activity logs
- Local reminder notifications with task deep linking
- Automatic reminder cancellation when a task is completed
- Local persistence on Android, iOS, and web
- Responsive layout for mobile and web

## Tech Stack

- Expo SDK 56
- React Native 0.85.3
- React 19.2.3
- Expo Router 56
- TypeScript
- React Native Gesture Handler
- React Native Reanimated 4
- Expo Notifications
- AsyncStorage on native and `localStorage` on web

## Screens

### Task Board

The main route immediately opens the task management experience. It includes summary cards, the add-task form, a board/list switcher, and the three Kanban columns.

### Task Details

Each card links to `/task/[id]`, where users can review task metadata, change its status, add comments, and read its activity history.

## Getting Started

### Prerequisites

- Node.js 22.13 or newer
- pnpm
- Expo Go on a physical device, or an Android/iOS simulator

### Install

```bash
pnpm install
```

### Start the development server

```bash
pnpm start
```

Scan the QR code with Expo Go, or use the terminal shortcuts to open an emulator, simulator, or web browser.

Platform-specific commands are also available:

```bash
pnpm android
pnpm ios
pnpm web
```

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm start` | Start the Expo development server |
| `pnpm android` | Start Expo and open Android |
| `pnpm build:apk` | Create an installable Android APK with EAS Build |
| `pnpm ios` | Start Expo and open iOS |
| `pnpm web` | Start the web version |
| `pnpm lint` | Run Expo ESLint checks |
| `pnpm exec tsc --noEmit` | Run TypeScript type checking |

## Notifications

The app schedules local notifications when a future reminder is added to a task. Selecting a notification opens that task's details screen.

- iOS local reminders can be tested with Expo Go.
- Android notification support in this project requires a development build.
- Web stores reminder data but does not schedule native notifications.
- Notification permission must be granted by the user.

Create an Android development build when notification testing is required:

```bash
npx expo run:android
```

## Build an APK

Sign in to an Expo account, then start the cloud build:

```bash
npx eas-cli@latest login
pnpm build:apk
```

EAS will generate or reuse the Android signing credentials and provide a download link when the build completes. The `apk` profile in `eas.json` creates a file that can be installed directly on an Android device.

## Data and Persistence

The app starts with sample tasks from `src/data/seed-tasks.ts`. Changes are saved locally after storage hydration:

- Native: `@react-native-async-storage/async-storage`
- Web: browser `localStorage`

No backend, account, or network connection is required for task management. Data remains local to the current device or browser.

## Project Structure

```text
src/
  app/                 Expo Router routes
    _layout.tsx
    index.tsx
    task/[id].tsx
  components/          Reusable board, card, form, and switcher UI
  constants/           Theme colors, spacing, radii, and shadows
  data/                Seed task data
  hooks/               Shared task board state and actions
  types/               TypeScript task models
  utils/               Deadlines, sorting, notifications, and storage
```

Important application logic lives in `src/hooks/use-task-board.tsx`. It handles task creation, board movement, comments, activity logs, persistence, and reminder lifecycle behavior.

## Task Model

Each task contains:

- Title and description
- Board status
- Assignee
- Required time
- Deadline and optional reminder
- Low, medium, or high priority
- Comments
- Activity history
- Creation and update timestamps

## Deadline Styling

Cards communicate urgency without overwhelming the board:

| State | Appearance |
| --- | --- |
| Completed | Green styling |
| Overdue | Red accent |
| Due within 24 hours | Orange urgent accent |
| Due within 3 days | Soft orange warning accent |
| Later deadline | Neutral white card |

## Verification

Run the static checks before submission:

```bash
pnpm lint
pnpm exec tsc --noEmit
```

The project currently passes both checks. Device testing should cover card dragging, storage after reload, notification permission, reminder delivery, and notification navigation.

## Assignment Coverage

This project implements the requested visual productivity workflow:

- Boards, lists, and cards
- Task creation and assignment
- Drag-and-drop status changes
- Priority, required time, and deadline display
- Deadline-based colors and green completed cards
- Comments and activity logs
- Local reminder alarms
- Board and deadline-sorted list views
- Instant local UI updates

## Documentation

Development follows the versioned [Expo SDK 56 documentation](https://docs.expo.dev/versions/v56.0.0/).

## License

This project is available under the terms in [LICENSE](./LICENSE).
