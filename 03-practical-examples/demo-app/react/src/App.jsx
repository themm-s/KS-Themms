import { useState } from 'react';
import { UserProvider } from './context/UserContext';
import UserDashboard from './components/UserDashboard';
import PatternDemo from './components/PatternDemo';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('users');

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏗️ React Архитектура на практике</h1>
        <p>Демонстрация принципов SOLID, паттернов проектирования и модульной архитектуры</p>
      </header>

      <nav className="app-nav">
        <button
          className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Управление пользователями
        </button>
        <button
          className={`nav-btn ${activeTab === 'patterns' ? 'active' : ''}`}
          onClick={() => setActiveTab('patterns')}
        >
          🎯 Паттерны проектирования
        </button>
      </nav>

      <main className="app-main">
        <UserProvider>
          {activeTab === 'users' && <UserDashboard />}
          {activeTab === 'patterns' && <PatternDemo />}
        </UserProvider>
      </main>

      <footer className="app-footer">
        <p>Демонстрация архитектурных принципов фронтенд-разработки на React</p>
      </footer>
    </div>
  );
}

export default App;
