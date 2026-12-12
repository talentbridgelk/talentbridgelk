# TalentBridgeLK Client — Complete Setup Guide (React + Vite + Tailwind CSS + Docker)

This guide walks through setting up the **TalentBridgeLK Client** from scratch—from creating the React + Vite app and configuring Tailwind CSS v4 to building and running it inside a Docker container.

---

## Prerequisites

Make sure the following tools are installed on your machine:

- **Node.js & npm** (Node.js 22+ recommended for local tooling)
- **Docker Desktop** (running in the background)

Verify installations in your terminal:

```powershell
node -v
npm -v
docker -v
```

---

## Step 1: Create the React + Vite Project

From the project root (`talentbridgelk/`), scaffold a new React app inside the `Client` folder using Vite:

```powershell
npm create vite@latest Client -- --template react
cd Client
npm install
```

This creates the base project structure (`src/`, `public/`, `index.html`, `package.json`, `vite.config.js`, `eslint.config.js`).

---

## Step 2: Install & Configure Tailwind CSS v4

Install Tailwind CSS and its Vite plugin:

```powershell
npm install tailwindcss @tailwindcss/vite
```

### 2.1 Update `Client/vite.config.js`

Add `@tailwindcss/vite` to the Vite plugins list:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
```

### 2.2 Import Tailwind in `Client/src/index.css`

Add the Tailwind v4 import at the top of `Client/src/index.css`:

```css
@import "tailwindcss";
```

---

## Step 3: Verify `Client/package.json`

Ensure `Client/package.json` includes `"type": "module"`, the `scripts` section (especially `"dev": "vite"`), and all required dependencies:

```json
{
  "name": "client",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "tailwindcss": "^4.3.5"
  },
  "devDependencies": {
    "@eslint/js": "^9.17.0",
    "@vitejs/plugin-react": "^4.3.4",
    "eslint": "^9.17.0",
    "eslint-plugin-react-hooks": "^5.1.0",
    "eslint-plugin-react-refresh": "^0.4.16",
    "globals": "^15.14.0",
    "vite": "^6.0.5"
  }
}
```

> **Note:** If you ever run `npm install` in a directory without an existing `package.json`, npm may create a minimal `package.json` with only that package. Always verify `"scripts"` and React/Vite dependencies are still present.

---

## Step 4: Add Docker Configuration

### 4.1 Create `Client/.dockerignore`

Prevent local `node_modules`, build artifacts, and `.env` files from being copied into the Docker build context:

```text
node_modules
dist
.git
.env
```

### 4.2 Create `Client/Dockerfile`

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

- `--host 0.0.0.0` is required so Vite listens on all network interfaces inside the container and is reachable from your host browser.

---

## Step 5: Build the Docker Image

Return to the repository root (`talentbridgelk/`) and build the image:

```powershell
cd ..
docker build -t talentbridge-client ./Client
```

---

## Step 6: Run the Docker Container

Start the `client-dev` container with port `5173` exposed and a bind mount for live hot-reloading:

**Windows (PowerShell):**

```powershell
docker run -d --name client-dev -p 5173:5173 -v "${PWD}\Client:/app" -v /app/node_modules talentbridge-client
```

**macOS / Linux (Bash):**

```bash
docker run -d --name client-dev -p 5173:5173 -v "$(pwd)/Client:/app" -v /app/node_modules talentbridge-client
```

- `-d`: Run in detached (background) mode.
- `--name client-dev`: Name the container `client-dev`.
- `-p 5173:5173`: Map host port `5173` to container port `5173`.
- `-v "${PWD}\Client:/app"`: Mount local `Client/` into `/app` so code edits reflect immediately.
- `-v /app/node_modules`: Keep the container's Linux-built `node_modules` in an anonymous volume so the host mount doesn't overwrite it.

---

## Step 7: Verify & Open in Browser

Check that the container is running:

```powershell
docker ps --filter "name=client-dev"
```

Check the Vite dev server logs:

```powershell
docker logs client-dev
```

You should see output similar to:

```text
> client@0.0.0 dev
> vite --host 0.0.0.0

  VITE v6.x.x  ready in ... ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://172.17.0.2:5173/
```

Open **`http://localhost:5173/`** (or `http://127.0.0.1:5173/`) in your browser.

---

## Step 8: Daily Development Workflow (Making Changes & Running)

You do **not** need to rebuild Docker every time you edit code. Choose whichever workflow you prefer (just don't run both on port `5173` at the same time):

### Option A: Develop with Docker (Recommended)
Because `client-dev` mounts your local `Client/` folder into `/app`, Vite's Hot Module Replacement (HMR) updates the browser automatically whenever you save a file in `src/`, `public/`, or `index.html`.

- **Start working:** `docker start client-dev` (if stopped)
- **Edit & save code:** Browser updates automatically at `http://localhost:5173/`
- **Only rebuild Docker if** you change `Client/package.json` (install/remove npm packages) or `Client/Dockerfile`.

### Option B: Develop Locally with `npm run dev`
If you prefer running Vite directly on your machine:

1. Stop the Docker container so port `5173` is free:
   ```powershell
   docker stop client-dev
   ```
2. Run locally:
   ```powershell
   cd Client
   npm install
   npm run dev
   ```

---

## Step 9: Testing & Quality Checks

Before wrapping up a feature, run linting and a production build check to catch syntax, hook, or bundling errors.

**If using Docker (`client-dev` running):**

```powershell
docker exec client-dev npm run lint
docker exec client-dev npm run build
```

**If running locally (inside `Client/`):**

```powershell
npm run lint
npm run build
```

- `npm run lint`: Runs ESLint (`eslint .`) using `Client/eslint.config.js`.
- `npm run build`: Builds the production bundle into `Client/dist/` to verify there are no Vite/Tailwind bundling errors.

---

## Step 10: Final Docker Build & Pushing to GitHub

Once development and tests pass, do a clean Docker rebuild to make sure anyone cloning your repo can build and run the container cleanly before you push to GitHub.

### 10.1 Clean Rebuild & Verify Docker

```powershell
docker rm -f -v client-dev
docker build --no-cache -t talentbridge-client ./Client
docker run -d --name client-dev -p 5173:5173 -v "${PWD}\Client:/app" -v /app/node_modules talentbridge-client
docker logs client-dev
```

Verify `http://localhost:5173/` loads with no errors in `docker logs client-dev`.

### 10.2 Check What Will Be Uploaded to GitHub

Make sure `Client/.gitignore` excludes `node_modules`, `dist`, and local files (and ensure you don't commit any `.env` files with secrets). Run:

```powershell
git status
```

### 10.3 Commit & Push to GitHub

```powershell
git add .
git commit -m "Describe your changes"
git push origin main
```

*(Replace `main` with your branch name if you are working on a feature branch.)*

---

## Quick Command Reference (Fresh GitHub Clone → Code Changes → Rebuild New Version)

### 1. Fresh Clone from GitHub & First-Time Docker Run
```powershell
git clone <your-repo-url>
cd talentbridgelk
docker build -t talentbridge-client:latest ./Client
docker run -d --name client-dev -p 5173:5173 -v "${PWD}\Client:/app" -v /app/node_modules talentbridge-client:latest
```

### 2. Make Code Changes & Test
- Edit files in `Client/src/` (live-reloads at `http://localhost:5173/`).
- Run lint and build checks:
  ```powershell
  docker exec client-dev npm run lint
  docker exec client-dev npm run build
  ```

### 3. Rebuild Docker for Every New Version After Code Changes
To bake your latest code into a new Docker image version (e.g., `v1.0.1` or `latest`) and restart the container with it:

```powershell
docker rm -f -v client-dev
docker build --no-cache -t talentbridge-client:v1.0.1 -t talentbridge-client:latest ./Client
docker run -d --name client-dev -p 5173:5173 -v "${PWD}\Client:/app" -v /app/node_modules talentbridge-client:v1.0.1
docker logs client-dev
```

---

## Useful Docker Commands & Troubleshooting

### Stop or Start the Container

```powershell
docker stop client-dev
docker start client-dev
```

### Rebuild After Changing `package.json`

Because `/app/node_modules` is stored in an anonymous volume, updating `Client/package.json` requires removing the old container (with `-v` to clear the old volume), rebuilding the image, and running a new container:

```powershell
docker rm -f -v client-dev
docker build -t talentbridge-client ./Client
docker run -d --name client-dev -p 5173:5173 -v "${PWD}\Client:/app" -v /app/node_modules talentbridge-client
```

### Common Errors

| Error | Cause | Fix |
| :--- | :--- | :--- |
| `ERR_CONNECTION_REFUSED` on `localhost:5173` | Container exited or isn't running | Run `docker ps -a` and `docker logs client-dev` to see why it stopped. |
| `npm error Missing script: "dev"` | `"scripts": { "dev": "vite" }` is missing in `Client/package.json` | Restore `"scripts"` and dependencies in `Client/package.json`, then rebuild and recreate the container. |
| `Cannot find package '@vitejs/plugin-react'` | Missing devDependencies or stale `/app/node_modules` volume | Verify `Client/package.json`, then run `docker rm -f -v client-dev`, rebuild, and `docker run` again. |
