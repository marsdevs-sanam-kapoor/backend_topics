# Data Streaming Setup - Complete Guide

This project includes implementations of four different data streaming methods, each with examples and use cases.

## 🎨 Frontend Demo Application

**A React.js frontend application is available to interactively test all streaming APIs!**

- **Location**: `/frontend` directory
- **Setup**: See [frontend/README.md](../../frontend/README.md)
- **Run**: `cd frontend && pnpm install && pnpm run dev`
- **Access**: http://localhost:5173
- **Configuration**: Set `VITE_API_URL` in `.env` file (default: `http://localhost:3000`)

The frontend provides an interactive UI to test:
- WebSocket connections and streaming
- Server-Sent Events (SSE) with multiple stream types
- HTTP Stream with various formats (JSON, CSV, NDJSON, Text)
- Polling (Short and Long) with configurable parameters

**All examples and manual testing instructions have been moved to the frontend app. Use the interactive UI instead of manual curl commands or code examples.**

---

## 📚 Backend Documentation

The backend implements four different data streaming methods. Each method has its own README with implementation details:

## 📋 Table of Contents

1. [WebSocket](#1-websocket)
2. [Polling (Short & Long)](#2-polling-short--long)
3. [Server-Sent Events (SSE)](#3-server-sent-events-sse)
4. [HTTP Stream](#4-http-stream)

---

## 1. WebSocket

**Location**: `src/streaming/websocket/`

**Features**:
- Bidirectional communication
- Real-time updates
- Low latency
- Full-duplex connection

**Endpoint**: WebSocket connection at `ws://localhost:3000/stream`

**Documentation**: See [websocket/README.md](./websocket/README.md)

**Demo**: Use the frontend app's WebSocket tab for interactive testing

---

## 2. Polling (Short & Long)

**Location**: `src/streaming/polling/`

### Short Polling
- **Endpoint**: `GET /polling/short?page=1&limit=10`
- Client makes frequent requests (1-5 second intervals)
- Simple to implement
- Higher server load

### Long Polling
- **Endpoint**: `GET /polling/long?timeout=30000&page=1&limit=10`
- Server holds request until data changes or timeout
- More efficient than short polling
- Lower server load

**Documentation**: See [polling/README.md](./polling/README.md)

**Demo**: Use the frontend app's Polling tab for interactive testing

---

## 3. Server-Sent Events (SSE)

**Location**: `src/streaming/sse/`

**Features**:
- Server-to-client only
- Automatic reconnection
- Built-in browser support (EventSource API)
- HTTP-based (works through firewalls)

**Endpoints**:
- `GET /sse/items?interval=2000&limit=10` (RxJS Observable)
- `GET /sse/items-manual?limit=10` (Manual stream)
- `GET /sse/items-events?limit=10` (Event-based)

**Documentation**: See [sse/README.md](./sse/README.md)

**Demo**: Use the frontend app's SSE tab for interactive testing

---

## 4. HTTP Stream

**Location**: `src/streaming/http-stream/`

**Features**:
- Chunked transfer encoding
- Multiple formats (JSON, CSV, Text, NDJSON)
- Works with any HTTP client
- Good for large data transfers

**Endpoints**:
- `GET /stream/items?limit=10&format=json` (JSON array)
- `GET /stream/items-continuous?interval=2000&limit=10` (Continuous NDJSON)
- `GET /stream/items-csv?limit=10` (CSV format)
- `GET /stream/items-text?limit=10&delimiter=|` (Text format)

**Documentation**: See [http-stream/README.md](./http-stream/README.md)

**Demo**: Use the frontend app's HTTP Stream tab for interactive testing

---

## Comparison Table

| Method | Direction | Protocol | Complexity | Latency | Use Case |
|--------|-----------|----------|------------|---------|----------|
| **WebSocket** | Bidirectional | WS/WSS | Medium | Very Low | Chat, gaming, real-time collaboration |
| **Short Polling** | Client → Server | HTTP | Low | Medium | Simple updates, low frequency |
| **Long Polling** | Client → Server | HTTP | Medium | Low | Efficient updates, medium frequency |
| **SSE** | Server → Client | HTTP | Low | Low | Notifications, live feeds, one-way updates |
| **HTTP Stream** | Server → Client | HTTP | Low | Medium | File downloads, data export, logs |

---

## Quick Test

1. **Start the backend server**:
```bash
pnpm run start:dev
```

2. **Start the frontend app**:
```bash
cd frontend
pnpm install
pnpm run dev
```

3. **Open the browser** at `http://localhost:5173` and use the interactive UI to test all streaming methods.

For API reference and endpoint details, see [ENDPOINTS.md](./ENDPOINTS.md)

---

## Choosing the Right Method

- **WebSocket**: When you need bidirectional, real-time communication
- **Short Polling**: For simple, infrequent updates
- **Long Polling**: For efficient, event-driven updates
- **SSE**: For server-to-client notifications and feeds
- **HTTP Stream**: For large data transfers and exports

---

## Notes

- All streaming methods use the `ItemsService` to fetch data
- Make sure you have seeded the database with items: `pnpm run seed`
- Each method includes error handling and cleanup
- **Use the frontend app for interactive testing** - all examples are now in the React UI
- For implementation details, see each subdirectory's README
- For API endpoint reference, see [ENDPOINTS.md](./ENDPOINTS.md)


