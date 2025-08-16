import { useMemo } from 'react'
import { useUsers } from '../context/UserContext'

function UserStats() {
  const { getStats } = useUsers()

  // Мемоизированная статистика
  const stats = useMemo(() => {
    return getStats()
  }, [getStats])

  return (
    <section className="stats-section">
      <h2>Статистика</h2>
      <div className="stats">
        <div className="stat-item">
          <span className="stat-label">Всего пользователей:</span>
          <span className="stat-value">{stats.total}</span>
        </div>
        
        <div className="stat-item">
          <span className="stat-label">Админов:</span>
          <span className="stat-value admin">{stats.admins}</span>
        </div>
        
        <div className="stat-item">
          <span className="stat-label">Обычных пользователей:</span>
          <span className="stat-value user">{stats.regularUsers}</span>
        </div>
        
        <div className="stat-item">
          <span className="stat-label">Процент админов:</span>
          <span className="stat-value percentage">
            {stats.total > 0 ? Math.round((stats.admins / stats.total) * 100) : 0}%
          </span>
        </div>
      </div>
    </section>
  )
}

export default UserStats
