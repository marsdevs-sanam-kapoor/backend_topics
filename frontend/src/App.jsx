import React, { useState } from 'react';
import WebSocketDemo from './components/WebSocketDemo';
import SSEDemo from './components/SSEDemo';
import HttpStreamDemo from './components/HttpStreamDemo';
import PollingDemo from './components/PollingDemo';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('websocket');

  const tabs = [
    { id: 'websocket', label: '🔌 WebSocket', component: WebSocketDemo },
    { id: 'sse', label: '📨 SSE', component: SSEDemo },
    { id: 'http-stream', label: '🌊 HTTP Stream', component: HttpStreamDemo },
    { id: 'polling', label: '🔄 Polling', component: PollingDemo },
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || WebSocketDemo;

  return (
    <div className="app">
      <header className="app-header">
        <h1>🚀 Streaming APIs Demo</h1>
        <p>Interactive demonstration of WebSocket, SSE, HTTP Stream, and Polling</p>
      </header>

      <nav className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="main-content">
        <ActiveComponent />
      </main>
    </div>
  );
}

export default App;
