import { memo, useState } from 'react'
import { useUsers } from '../context/UserContext'

const UserCard = memo(function UserCard({ user }) {
  const { deleteUser } = useUsers()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (window.confirm(`Удалить пользователя "${user.name}"?`)) {
      setIsDeleting(true)
      try {
        await deleteUser(user.id)
      } catch (error) {
        console.error('Error deleting user:', error)
      } finally {
        setIsDeleting(false)
      }
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="user-card">
      <div className="user-info">
        <h3>{user.name}</h3>
        <p>{user.email}</p>
        <span className={`role ${user.role}`}>
          {user.role === 'admin' ? '👑 Админ' : '👤 Пользователь'}
        </span>
        <p className="user-date">
          <small>Создан: {formatDate(user.createdAt)}</small>
        </p>
      </div>
      
      <div className="user-actions">
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="delete-btn"
          title="Удалить пользователя"
        >
          {isDeleting ? 'Удаление...' : '🗑️ Удалить'}
        </button>
      </div>
    </div>
  )
})

export default UserCard
