# Streaming APIs Frontend Demo

React.js frontend application demonstrating all streaming APIs from the backend.

## Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

## Setup

1. **Install pnpm** (if not already installed):
```bash
npm install -g pnpm
# or
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

2. **Install dependencies**:
```bash
pnpm install
```

3. **Configure API URL** (optional):
```bash
# Copy the example env file
cp .env.example .env

# Edit .env and set your API URL (default: http://localhost:3000)
VITE_API_URL=http://localhost:3000
```

4. **Start the development server**:
```bash
pnpm run dev
```

The app will be available at `http://localhost:5173`

## Backend Setup

Make sure the backend server is running on the configured API URL (default: `http://localhost:3000`):

```bash
# From project root
pnpm run start:dev
```

## Usage

1. Open the app in your browser at `http://localhost:5173`
2. Navigate between different streaming methods using the tabs:
   - **WebSocket** - Bidirectional real-time communication
   - **SSE** - Server-Sent Events with multiple stream types
   - **HTTP Stream** - Chunked transfer encoding with multiple formats
   - **Polling** - Short and long polling strategies
3. Configure parameters (limit, interval, timeout, etc.)
4. Start streaming and observe real-time data
5. Messages are displayed in real-time with timestamps

## Environment Variables

- `VITE_API_URL`: Backend API URL (default: `http://localhost:3000`)

All components use this environment variable for API connections. Update `.env` file to change the API URL.

## Available Scripts

- `pnpm run dev` - Start development server
- `pnpm run build` - Build for production
- `pnpm run preview` - Preview production build

## Components

- `App.jsx` - Main application with tab navigation
- `WebSocketDemo.jsx` - WebSocket streaming component
- `SSEDemo.jsx` - Server-Sent Events component
- `HttpStreamDemo.jsx` - HTTP Stream component
- `PollingDemo.jsx` - Polling (short and long) component

## Build for Production

```bash
pnpm run build
```

The built files will be in the `dist` directory. Make sure to set `VITE_API_URL` in your production environment.

## Troubleshooting

- **Port already in use**: Change the port in `vite.config.js` or use `pnpm run dev -- --port 5174`
- **CORS errors**: Make sure CORS is enabled in the backend (`src/main.ts`)
- **Connection refused**: Ensure backend is running on the configured API URL
- **No data**: Run `pnpm run seed` in the project root to populate the database