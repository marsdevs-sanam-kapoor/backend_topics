# 🚀 Streaming APIs Demo - Quick Start

This project includes a complete React.js frontend application to interactively test all streaming APIs.

## Quick Start

### 1. Start the Backend

```bash
# From project root
pnpm install
pnpm run seed  # Seed the database with sample data
pnpm run start:dev
```

Backend will run on `http://localhost:3000`

### 2. Start the Frontend

```bash
# Open a new terminal
cd frontend
pnpm install
pnpm run dev
```

Frontend will run on `http://localhost:5173`

### 3. Open in Browser

Navigate to `http://localhost:5173` and start testing the streaming APIs!

## Available Demos

### 🔌 WebSocket
- Bidirectional real-time communication
- Start/stop streaming
- Get items on-demand
- Real-time updates

### 📨 Server-Sent Events (SSE)
- Continuous stream (RxJS)
- Manual stream with heartbeat
- Event-based stream (change detection)

### 🌊 HTTP Stream
- JSON array streaming
- Continuous NDJSON stream
- CSV export
- Text format streaming

### 🔄 Polling
- Short polling (frequent requests)
- Long polling (waits for changes)
- Long polling with SSE-style format

## Features

- ✅ Interactive UI for all streaming methods
- ✅ Real-time message display with timestamps
- ✅ Configurable parameters (limit, interval, timeout)
- ✅ Multiple stream types per method
- ✅ Clean, modern interface
- ✅ Responsive design

## API Endpoints

All endpoints are documented in `src/streaming/ENDPOINTS.md`

## Troubleshooting

- **CORS errors**: Make sure CORS is enabled in `src/main.ts` (already configured)
- **Connection refused**: Ensure backend is running on port 3000
- **No data**: Run `pnpm run seed` to populate the database
- **WebSocket not connecting**: Check that Socket.IO server is running

## Project Structure

```
backend_topics/
├── src/
│   └── streaming/          # Backend streaming implementations
│       ├── websocket/
│       ├── sse/
│       ├── http-stream/
│       └── polling/
├── frontend/               # React.js frontend demo
│   ├── src/
│   │   ├── components/    # Demo components
│   │   └── App.jsx         # Main app
│   └── package.json
└── package.json
```
