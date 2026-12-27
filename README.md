<div align="center">

# FlowPilot

**A real-time project planner with a Kanban board, draggable timeline, calendar, and interactive analytics.**

[**Try FlowPilot live ↗**](https://flowpilot-charan.onrender.com/) · [Product tour](#product-tour) · [Engineering](#engineering) · [Run locally](#run-locally) · [Tests](#verification)

React · Redux Toolkit · Node.js · Express · Socket.IO · MongoDB Atlas

</div>

[![Two-week FlowPilot timeline with eight tasks, color-coded duration bars, and a marker for today](docs/screenshots/timeline.jpg)](https://flowpilot-charan.onrender.com/)

## Try it in a minute

Open [FlowPilot](https://flowpilot-charan.onrender.com/) and choose **Try live demo**. No signup required. The free Render instance can take about a minute to wake after inactivity.

1. In **Timeline**, drag *Build responsive navigation* one day to the right. Drag its right edge to extend the deadline.
2. In **Calendar**, select the new deadline. Open the task from the daily agenda and mark a subtask complete.
3. In **Board**, move the card to Done. Open **Analytics** and select the Done bar to see which tasks contributed to the new completion count.

Each demo has eight tasks and two sample profiles in an isolated workspace. Sessions last 24 hours. MongoDB TTL indexes remove demo data asynchronously.

## Product tour

### Timeline · Plan the schedule

Switch between **1, 2, and 4 weeks**, filter by status, or jump back to Today. A bar shows the inclusive duration of a task. Moving it preserves that duration, while resizing changes the deadline. Select a date header to create a task due that day.

Tasks with only a deadline appear as one-day milestones. Tasks without deadlines stay in **Unscheduled**, where you can assign dates. Open any task to enter exact dates without dragging.

### Calendar · Review a day

Status dots show which days have deadlines. Select a day to see its agenda, open a task, or create one with the date already filled in. The selected date and today have distinct highlights.

![Dark-mode December calendar with December 29 selected and a high-priority task in the daily agenda](docs/screenshots/calendar.jpg)

### Board · Coordinate work

Drag cards between Backlog, To Do, In Progress, and Done. On touchscreens, use the dotted handle or status menu. Search by task text, label, or issue key, then narrow the results by priority or overdue status.

![Kanban board with four columns, assignee initials, priorities, labels, deadlines, and checklist progress](docs/screenshots/board.jpg)

- **Projects and teams** — Keep personal tasks private or create a shared project. Owners add registered teammates by email. Editors can create, update, and delete tasks.
- **Task details** — Assign work, set a priority and label, write a description, choose start and due dates, and track subtasks in a side drawer.
- **Collaboration** — Post comments, inspect activity history, and see teammates’ updates without refreshing. Use two regular accounts in separate browser profiles to try this.

### Analytics · Explore the numbers

Review completion, overdue work, and status and priority breakdowns. Select a metric or chart bar to inspect its underlying tasks and open one directly.

![Dark-mode analytics with 25% completion and interactive status and priority charts](docs/screenshots/analytics.jpg)

The responsive interface includes a collapsible sidebar, a highlighted active sign-in or signup tab, persistent light and dark themes, and a command menu accessible with **⌘ K** or **Ctrl K**.

## Engineering

A task has one stored schedule shared across all four views. Moving a timeline bar changes the same deadline used by the calendar, board, and overdue count.

| Design decision | Implementation |
| --- | --- |
| Calendar-day arithmetic | The [timeline](client/src/pages/dashboard/Timeline.jsx) converts pointer movement to whole-day offsets. UTC day numbers avoid daylight-saving shifts. The [task model](server/models/task.model.js) rejects invalid or reversed ranges. |
| Project isolation | [JWT authentication](server/middleware/auth.js) identifies the caller. The [task controller](server/controllers/taskController.js) scopes personal queries by creator and checks shared project membership. |
| Concurrent edits | Version checks reject stale detail saves with HTTP 409. Comments append independently so posting a comment does not overwrite task fields. |
| Real-time updates | After a successful write, [Socket.IO](server/live.js) notifies the relevant users. [Redux](client/src/redux/taskSlice.js) refreshes the active project and ignores older responses that arrive late. |
| Deployment | Express serves the compiled React app, REST API, and live connections from one origin. Scaling beyond one server would require a shared Socket.IO adapter. |

## Run locally

Install Node.js 22, npm and a running MongoDB instance. Run these commands from the repository root in a POSIX shell.

```sh
npm ci
npm ci --prefix server
npm ci --prefix client
cp -n .env.example .env
```

Set a private `JWT_SECRET` in the root `.env` and configure `MONGO_URI` for your development database. Keep secrets out of Git. Then run:

```sh
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite proxies the API and Socket.IO to port 4000. Leave `VITE_API_URL` unset for same-origin use. To test collaboration, sign in with different accounts in separate browser profiles.

## Verification

```sh
npm test
npm --prefix client run lint
npm run build
```

The [integration suite](server/test/workflow.test.js) starts a temporary HTTP server and creates a unique database on MongoDB at `127.0.0.1:27017`. Six tests cover database health, task persistence and stale edits, project isolation, two-user synchronization, demo expiry metadata, and timeline date validation across month boundaries. The suite deletes its temporary database afterward.

For a browser check, open the same project in two tabs. Move a card in one tab, confirm the second tab updates without a refresh, then reload both.

## Deployment

The [live app](https://flowpilot-charan.onrender.com/) runs on Render with MongoDB Atlas in Singapore. [Check database connectivity](https://flowpilot-charan.onrender.com/api/health).

For a fresh deployment from this source, use [render.yaml](render.yaml) as a Render Blueprint. Provide a dedicated Atlas connection string in `MONGO_URI`, allow the service’s outbound ranges in Atlas, and use a database user with read/write access scoped to the app database. Render generates the signing secret. Set `CLIENT_URL` if using a custom origin.

The live Render service builds directly from `main` with **Auto-Deploy → On Commit**. It installs the client and server dependencies, builds the React app, and starts Express with `npm run production`. Render checks `/api/health` to confirm MongoDB connectivity before routing traffic to a new deployment.

To verify a release, compare the commit shown in Render’s Deploys view with the [latest commit on main](https://github.com/charan168/sdp-17-ps-02/commits/main/), then open the live demo and refresh the board.
