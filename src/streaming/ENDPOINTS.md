# Streaming APIs - Endpoints & Use Cases

Complete reference for all streaming API endpoints with use cases and examples.

## 📡 WebSocket

**Namespace**: `/stream`  
**Connection**: `ws://localhost:3000/stream`

### Events

#### Client → Server

| Event | Parameters | Description | Use Case |
|-------|------------|-------------|----------|
| `start-items-stream` | `{ limit?: number, interval?: number }` | Start periodic streaming | Real-time dashboards, live feeds |
| `stop-items-stream` | - | Stop active stream | User pause/stop functionality |
| `get-items` | `{ page?: number, limit?: number }` | Get items once | On-demand data fetching |

#### Server → Client

| Event | Description | Use Case |
|-------|-------------|----------|
| `connected` | Connection confirmation | Initial handshake |
| `stream-started` | Stream started confirmation | Stream lifecycle management |
| `stream-stopped` | Stream stopped confirmation | Stream lifecycle management |
| `items-stream` | Periodic item updates | Real-time data display |
| `items-response` | Single items response | Request-response pattern |
| `stream-error` | Stream error | Error handling |
| `items-error` | Items fetch error | Error handling |

**Best For**: Chat apps, gaming, real-time collaboration, bidirectional communication

---

## 🔄 Polling

### Short Polling

**Endpoint**: `GET /polling/short?page=1&limit=10`

**Use Cases**:
- Simple status checks
- Low-frequency updates (every 5-30 seconds)
- Dashboard widgets that don't need real-time data
- Simple notification systems

**Example**:
```bash
curl "http://localhost:3000/polling/short?page=1&limit=10"
```

### Long Polling

**Endpoint**: `GET /polling/long?timeout=30000&page=1&limit=10`

**Use Cases**:
- Real-time notifications when data changes
- Efficient updates for chat applications
- Monitoring dashboard updates
- Stock price updates

**Example**:
```bash
curl "http://localhost:3000/polling/long?timeout=30000&page=1&limit=10"
```

### Long Polling (SSE-style)

**Endpoint**: `GET /polling/long-sse?timeout=30000&page=1&limit=10`

**Use Cases**:
- Better browser compatibility than standard long polling
- Progressive updates with initial data
- Real-time feeds with change detection

**Example**:
```bash
curl -N "http://localhost:3000/polling/long-sse?timeout=30000&page=1&limit=10"
```

**Best For**: Efficient updates, change detection, medium-frequency polling

---

## 📨 Server-Sent Events (SSE)

### Continuous Stream (RxJS)

**Endpoint**: `GET /sse/items?interval=2000&limit=10`

**Use Cases**:
- Continuous data streaming with configurable intervals
- Live dashboards
- Real-time feeds

**Example**:
```bash
curl -N "http://localhost:3000/sse/items?interval=2000&limit=10"
```

### Manual Stream with Heartbeat

**Endpoint**: `GET /sse/items-manual?limit=10`

**Use Cases**:
- Manual control over stream
- Heartbeat for connection monitoring
- Production applications requiring connection health checks

**Example**:
```bash
curl -N "http://localhost:3000/sse/items-manual?limit=10"
```

### Event-based Stream (Change Detection)

**Endpoint**: `GET /sse/items-events?limit=10`

**Use Cases**:
- Efficient updates only when data changes
- Notification systems
- Change detection
- Reducing bandwidth

**Example**:
```bash
curl -N "http://localhost:3000/sse/items-events?limit=10"
```

**Best For**: Notifications, live feeds, one-way server-to-client updates

---

## 🌊 HTTP Stream

### JSON Stream

**Endpoint**: `GET /stream/items?limit=10&format=json`

**Formats**: `json` (array), `ndjson` (newline-delimited), `text` (plain)

**Use Cases**:
- Progressive JSON array streaming
- Large dataset downloads
- Data export

**Example**:
```bash
curl -N "http://localhost:3000/stream/items?limit=10&format=json"
```

### Continuous NDJSON Stream

**Endpoint**: `GET /stream/items-continuous?interval=2000&limit=10`

**Use Cases**:
- Continuous data feed in NDJSON format
- Real-time logs
- Continuous monitoring
- Data pipelines

**Example**:
```bash
curl -N "http://localhost:3000/stream/items-continuous?interval=2000&limit=10"
```

### CSV Stream

**Endpoint**: `GET /stream/items-csv?limit=10`

**Use Cases**:
- CSV data export
- Spreadsheet downloads
- Data export
- Reporting
- Excel-compatible downloads

**Example**:
```bash
curl -N "http://localhost:3000/stream/items-csv?limit=10" > items.csv
```

### Text Stream

**Endpoint**: `GET /stream/items-text?limit=10&delimiter=|`

**Use Cases**:
- Custom text format
- Log streaming
- Simple data feeds
- Log files
- Simple text exports

**Example**:
```bash
curl -N "http://localhost:3000/stream/items-text?limit=10&delimiter=|"
```

**Best For**: Large file downloads, data export, logs, progressive loading

---

## 🎯 Quick Reference

### When to Use Each Method

| Method | Best For | Direction | Complexity |
|--------|----------|-----------|------------|
| **WebSocket** | Chat, gaming, real-time collaboration | Bidirectional | Medium |
| **Short Polling** | Simple updates, low frequency | Client → Server | Low |
| **Long Polling** | Efficient updates, change detection | Client → Server | Medium |
| **SSE** | Notifications, live feeds | Server → Client | Low |
| **HTTP Stream** | File downloads, data export | Server → Client | Low |

### Testing Commands

```bash
# Start server
pnpm run start:dev

# Test Short Polling
curl "http://localhost:3000/polling/short?limit=5"

# Test Long Polling
curl "http://localhost:3000/polling/long?timeout=5000&limit=5"

# Test SSE
curl -N "http://localhost:3000/sse/items-manual?limit=5"

# Test HTTP Stream
curl -N "http://localhost:3000/stream/items?limit=5"
curl -N "http://localhost:3000/stream/items-continuous?interval=1000&limit=5"
curl -N "http://localhost:3000/stream/items-csv?limit=5"
```

---

## 📝 Notes

- All endpoints use the `ItemsService` to fetch data
- Make sure to seed the database: `pnpm run seed`
- All methods include error handling and cleanup
- CORS is enabled for browser compatibility
- WebSocket uses Socket.IO for better compatibility
