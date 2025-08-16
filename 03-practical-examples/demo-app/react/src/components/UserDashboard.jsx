import { useEffect, useState } from 'react';
import { useUsers } from '../context/UserContext';
import UserForm from './UserForm';
import UserControls from './UserControls';
import UserList from './UserList';
import UserStats from './UserStats';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

function UserDashboard() {
  const { users, loading, error, loadUsers } = useUsers();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  // Загружаем пользователей при монтировании компонента
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Обработка поиска и фильтрации
  const handleSearch = (term, role, sort) => {
    setSearchTerm(term);
    setFilterRole(role);
    setSortBy(sort);
  };

  if (loading && users.length === 0) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage error={error} />;
  }

  return (
    <div className="user-dashboard">
      <UserForm />

      <UserControls
        searchTerm={searchTerm}
        filterRole={filterRole}
        sortBy={sortBy}
        onSearch={handleSearch}
      />

      <UserList
        searchTerm={searchTerm}
        filterRole={filterRole}
        sortBy={sortBy}
      />

      <UserStats />
    </div>
  );
}

export default UserDashboard;
