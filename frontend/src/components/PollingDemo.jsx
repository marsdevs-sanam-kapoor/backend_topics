import React, { useState, useRef, useEffect } from 'react';
import './Demo.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function PollingDemo() {
  const [polling, setPolling] = useState(false);
  const [messages, setMessages] = useState([]);
  const [limit, setLimit] = useState(10);
  const [timeout, setTimeout] = useState(30000);
  const [pollType, setPollType] = useState('short');
  const [pollInterval, setPollInterval] = useState(2000);
  const intervalRef = useRef(null);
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

  const startShortPolling = async () => {
    const poll = async () => {
      try {
        const response = await fetch(`${API_URL}/polling/short?page=1&limit=${limit}`);
        const data = await response.json();
        addMessage('data', 'Short poll response', data);
      } catch (error) {
        addMessage('error', 'Short poll error', error.message);
      }
    };

    // Immediate first poll
    await poll();

    // Then poll at intervals
    intervalRef.current = setInterval(poll, pollInterval);
  };

  const startLongPolling = async () => {
    const poll = async () => {
      try {
        const response = await fetch(
          `${API_URL}/polling/long?timeout=${timeout}&page=1&limit=${limit}`
        );
        const data = await response.json();
        addMessage('data', 'Long poll response', data);
        
        // Continue polling if still active
        if (polling) {
          poll();
        }
      } catch (error) {
        addMessage('error', 'Long poll error', error.message);
        // Retry after delay if still active
        if (polling) {
          setTimeout(() => poll(), 1000);
        }
      }
    };

    poll();
  };

  const startLongPollingSSE = async () => {
    const poll = async () => {
      try {
        const response = await fetch(
          `${API_URL}/polling/long-sse?timeout=${timeout}&page=1&limit=${limit}`
        );

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                addMessage('data', 'Long poll SSE response', data);
              } catch (e) {
                addMessage('data', 'Long poll SSE (non-JSON)', line);
              }
            }
          }
        }

        // Continue polling if still active
        if (polling) {
          poll();
        }
      } catch (error) {
        addMessage('error', 'Long poll SSE error', error.message);
        // Retry after delay if still active
        if (polling) {
          setTimeout(() => poll(), 1000);
        }
      }
    };

    poll();
  };

  const startPolling = () => {
    setPolling(true);
    addMessage('success', `Started ${pollType} polling`);

    if (pollType === 'short') {
      startShortPolling();
    } else if (pollType === 'long') {
      startLongPolling();
    } else if (pollType === 'long-sse') {
      startLongPollingSSE();
    }
  };

  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPolling(false);
    addMessage('info', 'Polling stopped');
  };

  const clearMessages = () => {
    setMessages([]);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div className="demo-container">
      <div className="demo-header">
        <h2>Polling (Short & Long)</h2>
        <p>Efficient data updates with short and long polling strategies</p>
      </div>

      <div className="demo-controls">
        <div className="control-group">
          <label>
            Poll Type:
            <select
              value={pollType}
              onChange={(e) => setPollType(e.target.value)}
              disabled={polling}
            >
              <option value="short">Short Polling</option>
              <option value="long">Long Polling</option>
              <option value="long-sse">Long Polling (SSE-style)</option>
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
              disabled={polling}
            />
          </label>
          {pollType === 'short' && (
            <label>
              Poll Interval (ms):
              <input
                type="number"
                value={pollInterval}
                onChange={(e) => setPollInterval(parseInt(e.target.value) || 2000)}
                min="500"
                max="10000"
                step="500"
                disabled={polling}
              />
            </label>
          )}
          {(pollType === 'long' || pollType === 'long-sse') && (
            <label>
              Timeout (ms):
              <input
                type="number"
                value={timeout}
                onChange={(e) => setTimeout(parseInt(e.target.value) || 30000)}
                min="5000"
                max="120000"
                step="5000"
                disabled={polling}
              />
            </label>
          )}
        </div>

        <div className="button-group">
          {!polling ? (
            <button className="btn btn-primary" onClick={startPolling}>
              Start Polling
            </button>
          ) : (
            <button className="btn btn-danger" onClick={stopPolling}>
              Stop Polling
            </button>
          )}
          <button className="btn btn-secondary" onClick={clearMessages}>
            Clear
          </button>
        </div>

        <div className={`status ${polling ? 'connected' : 'disconnected'}`}>
          Status: {polling ? 'Polling' : 'Idle'}
        </div>
      </div>

      <div className="demo-output">
        <h3>Messages ({messages.length})</h3>
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="empty-state">No messages yet. Start polling to receive data.</div>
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

export default PollingDemo;
