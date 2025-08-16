import { useMemo } from 'react'
import { useUsers } from '../context/UserContext'
import UserCard from './UserCard'
import LoadingSpinner from './LoadingSpinner'
import ErrorMessage from './ErrorMessage'

function UserList({ searchTerm, filterRole, sortBy }) {
  const { users, loading, error, searchUsers } = useUsers()

  // Мемоизированная фильтрация и сортировка пользователей
  const filteredUsers = useMemo(() => {
    return searchUsers(searchTerm, filterRole, sortBy)
  }, [users, searchTerm, filterRole, sortBy, searchUsers])

  return (
    <section className="users-section">
      <h2>Список пользователей ({filteredUsers.length})</h2>
      
      {loading && users.length === 0 && <LoadingSpinner />}
      
      {error && <ErrorMessage error={error} />}
      
      {!loading && !error && filteredUsers.length === 0 && (
        <div className="empty-state">
          <p>Пользователи не найдены</p>
          {searchTerm || filterRole !== 'all' ? (
            <p>Попробуйте изменить параметры поиска</p>
          ) : (
            <p>Добавьте первого пользователя</p>
          )}
        </div>
      )}
      
      {!loading && !error && filteredUsers.length > 0 && (
        <div className="user-list">
          {filteredUsers.map(user => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      )}
    </section>
  )
}

export default UserList
