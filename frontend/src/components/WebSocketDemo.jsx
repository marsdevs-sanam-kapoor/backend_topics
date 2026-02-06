import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import './Demo.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function WebSocketDemo() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [limit, setLimit] = useState(10);
  const [interval, setInterval] = useState(2000);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connect = () => {
    const newSocket = io(`${API_URL}/stream`, {
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      setConnected(true);
      addMessage('success', 'Connected to WebSocket server');
    });

    newSocket.on('connected', (data) => {
      addMessage('success', 'Server connection confirmed', data);
    });

    newSocket.on('stream-started', (data) => {
      addMessage('success', 'Stream started', data);
    });

    newSocket.on('stream-stopped', (data) => {
      addMessage('info', 'Stream stopped', data);
    });

    newSocket.on('items-stream', (data) => {
      addMessage('data', 'Items stream update', data);
    });

    newSocket.on('items-response', (data) => {
      addMessage('data', 'Items response', data);
    });

    newSocket.on('stream-error', (error) => {
      addMessage('error', 'Stream error', error);
    });

    newSocket.on('items-error', (error) => {
      addMessage('error', 'Items error', error);
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      addMessage('error', 'Disconnected from server');
    });

    setSocket(newSocket);
  };

  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
      setConnected(false);
    }
  };

  const startStream = () => {
    if (socket && connected) {
      socket.emit('start-items-stream', { limit, interval });
    }
  };

  const stopStream = () => {
    if (socket && connected) {
      socket.emit('stop-items-stream');
    }
  };

  const getItems = () => {
    if (socket && connected) {
      socket.emit('get-items', { page: 1, limit });
    }
  };

  const addMessage = (type, title, data = null) => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      type,
      title,
      data,
      timestamp: new Date().toLocaleTimeString(),
    }]);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return (
    <div className="demo-container">
      <div className="demo-header">
        <h2>WebSocket Streaming</h2>
        <p>Bidirectional real-time communication for chat, gaming, and collaboration</p>
      </div>

      <div className="demo-controls">
        <div className="control-group">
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
        </div>

        <div className="button-group">
          {!connected ? (
            <button className="btn btn-primary" onClick={connect}>
              Connect
            </button>
          ) : (
            <>
              <button className="btn btn-success" onClick={startStream}>
                Start Stream
              </button>
              <button className="btn btn-warning" onClick={stopStream}>
                Stop Stream
              </button>
              <button className="btn btn-info" onClick={getItems}>
                Get Items Once
              </button>
              <button className="btn btn-danger" onClick={disconnect}>
                Disconnect
              </button>
            </>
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
            <div className="empty-state">No messages yet. Connect to start receiving data.</div>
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

export default WebSocketDemo;
