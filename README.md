<div align="center">

# FlowPilot

**A collaborative Kanban board that keeps tasks, deadlines, and team activity in sync.**

[**Launch the live demo ↗**](https://flowpilot-charan.onrender.com/) · [Architecture](#how-a-card-move-works) · [Run locally](#run-locally) · [Tests](#verification)

React · Redux Toolkit · Node.js · Express · Socket.IO · MongoDB Atlas

</div>

[![FlowPilot board in light mode with eight tasks, priorities, deadlines, and assignments across four columns](docs/screenshots/board.jpg)](https://flowpilot-charan.onrender.com/)

## Try it in a minute

Open [FlowPilot](https://flowpilot-charan.onrender.com/) and select **Try live demo**. No signup is required. Render’s free instance can take about a minute to wake after inactivity.

1. **Move a card.** Drag a task from Backlog to In Progress, then refresh. The task stays in its new column. On a phone, use the dotted handle or the status menu.
2. **Track the details.** Open a task, check off a subtask, change its priority and save. Use the overdue filter to find work that needs attention.
3. **See the impact.** Move a task to Done and open Analytics. Select a chart bar to see the tasks behind the count. Use Calendar and Timeline to review deadlines.

Each demo gets an isolated workspace with eight tasks and two sample profiles. Demo sessions last 24 hours. MongoDB TTL indexes remove the data asynchronously. To collaborate with another person, use regular accounts and add a registered teammate by email under **Team**.

## Project analytics

![FlowPilot analytics in dark mode showing completion, overdue tasks, and interactive status and priority breakdowns](docs/screenshots/analytics.jpg)

The board, charts, calendar, and timeline share one project’s task data. Switch themes from the header or use **⌘ K** / **Ctrl K** to navigate with the command menu.

## How a card move works

1. [React pointer handlers](client/src/pages/taskmanagement/TaskManager.jsx) capture the drag, display a floating preview and resolve the destination column. The status menu uses the same update path.
2. [Redux Toolkit](client/src/redux/taskSlice.js) submits the change to Express. The [task controller](server/controllers/taskController.js) checks the signed-in user’s project membership, validates the status and saves the task and activity entry in MongoDB.
3. [Socket.IO](server/live.js) notifies the project’s users after the write succeeds. Connected clients reload the affected board. Request counters prevent older responses from replacing a newer view.

| Engineering decision | Why it matters |
| --- | --- |
| Private Personal board and shared projects | Existing personal tasks remain private. Owners manage membership. Editors can create, update and delete project tasks. |
| Version checks on detail edits | A stale save returns HTTP 409 so another person’s newer edit is preserved. Comments append independently. |
| Single-origin deployment | Express serves the React build, REST endpoints and live connections together. Multiple server replicas would need a shared Socket.IO adapter. |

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

The [integration suite](server/test/workflow.test.js) starts a temporary HTTP server and creates a unique database on MongoDB at `127.0.0.1:27017`. It checks database health, status transitions, stale edits, project separation, two-user synchronization and demo expiry metadata. The suite deletes its temporary database afterward.

For a browser check, open the same project in two tabs. Move a card in one tab, confirm the second tab updates without a refresh, then reload both.

## Deployment

The [live app](https://flowpilot-charan.onrender.com/) runs on Render with MongoDB Atlas in Singapore. [Check database connectivity](https://flowpilot-charan.onrender.com/api/health).

For a fresh deployment from this source, use [render.yaml](render.yaml) as a Render Blueprint. Provide a dedicated Atlas connection string in `MONGO_URI`, allow the service’s outbound ranges in Atlas, and use a database user with read/write access scoped to the app database. Render generates the signing secret. Set `CLIENT_URL` if using a custom origin.

The live Render service builds directly from `main` with **Auto-Deploy → On Commit**. It installs the client and server dependencies, builds the React app, and starts Express with `npm run production`. Render checks `/api/health` to confirm MongoDB connectivity before routing traffic to a new deployment.

To verify a release, compare the commit shown in Render’s Deploys view with the [latest commit on main](https://github.com/charan168/sdp-17-ps-02/commits/main/), then open the live demo and refresh the board.
