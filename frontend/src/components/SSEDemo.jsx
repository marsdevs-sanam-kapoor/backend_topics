import React, { useState, useRef, useEffect } from 'react';
import './Demo.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function SSEDemo() {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [limit, setLimit] = useState(10);
  const [interval, setInterval] = useState(2000);
  const [streamType, setStreamType] = useState('manual');
  const eventSourceRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (type, title, data = null) => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      type,
      title,
      data,
      timestamp: new Date().toLocaleTimeString(),
    }]);
  };

  const startStream = () => {
    if (connected) {
      stopStream();
    }

    let url = '';
    if (streamType === 'continuous') {
      url = `${API_URL}/sse/items?interval=${interval}&limit=${limit}`;
    } else if (streamType === 'manual') {
      url = `${API_URL}/sse/items-manual?limit=${limit}`;
    } else if (streamType === 'events') {
      url = `${API_URL}/sse/items-events?limit=${limit}`;
    }

    const eventSource = new EventSource(url);

    eventSource.onopen = () => {
      setConnected(true);
      addMessage('success', 'SSE connection opened');
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        addMessage('data', 'SSE message received', data);
      } catch (e) {
        addMessage('data', 'SSE message (non-JSON)', event.data);
      }
    };

    eventSource.onerror = (error) => {
      addMessage('error', 'SSE error', error);
      if (eventSource.readyState === EventSource.CLOSED) {
        setConnected(false);
        eventSource.close();
      }
    };

    eventSourceRef.current = eventSource;
  };

  const stopStream = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      setConnected(false);
      addMessage('info', 'SSE stream stopped');
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return (
    <div className="demo-container">
      <div className="demo-header">
        <h2>Server-Sent Events (SSE)</h2>
        <p>One-way server-to-client streaming for notifications and live feeds</p>
      </div>

      <div className="demo-controls">
        <div className="control-group">
          <label>
            Stream Type:
            <select
              value={streamType}
              onChange={(e) => setStreamType(e.target.value)}
              disabled={connected}
            >
              <option value="manual">Manual (with heartbeat)</option>
              <option value="continuous">Continuous (RxJS)</option>
              <option value="events">Event-based (change detection)</option>
            </select>
          </label>
          <label>
            Limit:
            <input
              type="number"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value) || 10)}
              min="1"
              max="100"
              disabled={connected}
            />
          </label>
          {streamType === 'continuous' && (
            <label>
              Interval (ms):
              <input
                type="number"
                value={interval}
                onChange={(e) => setInterval(parseInt(e.target.value) || 2000)}
                min="500"
                max="10000"
                step="500"
                disabled={connected}
              />
            </label>
          )}
        </div>

        <div className="button-group">
          {!connected ? (
            <button className="btn btn-primary" onClick={startStream}>
              Start Stream
            </button>
          ) : (
            <button className="btn btn-danger" onClick={stopStream}>
              Stop Stream
            </button>
          )}
          <button className="btn btn-secondary" onClick={clearMessages}>
            Clear
          </button>
        </div>

        <div className={`status ${connected ? 'connected' : 'disconnected'}`}>
          Status: {connected ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      <div className="demo-output">
        <h3>Messages ({messages.length})</h3>
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="empty-state">No messages yet. Start stream to receive data.</div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className={`message message-${msg.type}`}>
                <div className="message-header">
                  <span className="message-type">{msg.type.toUpperCase()}</span>
                  <span className="message-time">{msg.timestamp}</span>
                </div>
                <div className="message-title">{msg.title}</div>
                {msg.data && (
                  <pre className="message-data">{JSON.stringify(msg.data, null, 2)}</pre>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
    </div>
  );
}

export default SSEDemo;
