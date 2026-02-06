import React, { useState, useRef, useEffect } from 'react';
import './Demo.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function HttpStreamDemo() {
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState([]);
  const [limit, setLimit] = useState(10);
  const [interval, setInterval] = useState(2000);
  const [streamType, setStreamType] = useState('json');
  const abortControllerRef = useRef(null);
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

  const startStream = async () => {
    if (streaming) {
      stopStream();
      return;
    }

    setStreaming(true);
    abortControllerRef.current = new AbortController();

    let url = '';
    if (streamType === 'json') {
      url = `${API_URL}/stream/items?limit=${limit}&format=json`;
    } else if (streamType === 'continuous') {
      url = `${API_URL}/stream/items-continuous?interval=${interval}&limit=${limit}`;
    } else if (streamType === 'csv') {
      url = `${API_URL}/stream/items-csv?limit=${limit}`;
    } else if (streamType === 'text') {
      url = `${API_URL}/stream/items-text?limit=${limit}&delimiter=|`;
    }

    try {
      const response = await fetch(url, {
        signal: abortControllerRef.current.signal,
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      addMessage('success', `Started ${streamType.toUpperCase()} stream`);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        if (streamType === 'json') {
          // Try to parse complete JSON array
          try {
            const data = JSON.parse(buffer);
            addMessage('data', 'JSON chunk received', data);
            buffer = '';
          } catch (e) {
            // JSON not complete yet
          }
        } else if (streamType === 'continuous' || streamType === 'text') {
          // NDJSON or text - process line by line
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.trim()) {
              if (streamType === 'continuous') {
                try {
                  const data = JSON.parse(line);
                  addMessage('data', 'NDJSON line received', data);
                } catch (e) {
                  addMessage('data', 'Text line received', line);
                }
              } else {
                addMessage('data', 'Text line received', line);
              }
            }
          }
        } else if (streamType === 'csv') {
          // CSV - process line by line
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.trim()) {
              addMessage('data', 'CSV line received', line);
            }
          }
        }
      }

      addMessage('info', 'Stream completed');
      setStreaming(false);
    } catch (error) {
      if (error.name === 'AbortError') {
        addMessage('info', 'Stream aborted');
      } else {
        addMessage('error', 'Stream error', error.message);
      }
      setStreaming(false);
    }
  };

  const stopStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setStreaming(false);
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return (
    <div className="demo-container">
      <div className="demo-header">
        <h2>HTTP Stream</h2>
        <p>Chunked transfer encoding for large data transfers and exports</p>
      </div>

      <div className="demo-controls">
        <div className="control-group">
          <label>
            Stream Type:
            <select
              value={streamType}
              onChange={(e) => setStreamType(e.target.value)}
              disabled={streaming}
            >
              <option value="json">JSON Array</option>
              <option value="continuous">Continuous NDJSON</option>
              <option value="csv">CSV</option>
              <option value="text">Text</option>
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
              disabled={streaming}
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
                disabled={streaming}
              />
            </label>
          )}
        </div>

        <div className="button-group">
          {!streaming ? (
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

        <div className={`status ${streaming ? 'connected' : 'disconnected'}`}>
          Status: {streaming ? 'Streaming' : 'Idle'}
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

export default HttpStreamDemo;
