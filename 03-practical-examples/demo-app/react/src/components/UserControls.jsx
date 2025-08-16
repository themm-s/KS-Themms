import { useState, useEffect, useCallback } from 'react'

function UserControls({ searchTerm, filterRole, sortBy, onSearch }) {
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm)
  const [localFilterRole, setLocalFilterRole] = useState(filterRole)
  const [localSortBy, setLocalSortBy] = useState(sortBy)

  // Синхронизация с внешним состоянием
  useEffect(() => {
    setLocalSearchTerm(searchTerm)
    setLocalFilterRole(filterRole)
    setLocalSortBy(sortBy)
  }, [searchTerm, filterRole, sortBy])

  // Debounced поиск
  const debouncedSearch = useCallback(
    debounce((term, role, sort) => {
      onSearch(term, role, sort)
    }, 300),
    [onSearch]
  )

  // Обработка изменения поиска
  const handleSearchChange = (term) => {
    setLocalSearchTerm(term)
    debouncedSearch(term, localFilterRole, localSortBy)
  }

  // Обработка изменения фильтра роли
  const handleRoleChange = (role) => {
    setLocalFilterRole(role)
    onSearch(localSearchTerm, role, localSortBy)
  }

  // Обработка изменения сортировки
  const handleSortChange = (sort) => {
    setLocalSortBy(sort)
    onSearch(localSearchTerm, localFilterRole, sort)
  }

  return (
    <section className="controls-section">
      <h2>Поиск и фильтры</h2>
      <div className="controls">
        <div className="control-group">
          <label htmlFor="search">Поиск по имени:</label>
          <input
            id="search"
            type="text"
            value={localSearchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Введите имя..."
          />
        </div>

        <div className="control-group">
          <label htmlFor="filterRole">Фильтр по роли:</label>
          <select
            id="filterRole"
            value={localFilterRole}
            onChange={(e) => handleRoleChange(e.target.value)}
          >
            <option value="all">Все роли</option>
            <option value="admin">Админ</option>
            <option value="user">Пользователь</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="sortBy">Сортировка:</label>
          <select
            id="sortBy"
            value={localSortBy}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            <option value="name">По имени</option>
            <option value="email">По email</option>
            <option value="role">По роли</option>
            <option value="createdAt">По дате создания</option>
          </select>
        </div>
      </div>
    </section>
  )
}

// Утилита для debounce
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export default UserControls
