import { useForm } from '../hooks/useForm';
import { useUsers } from '../context/UserContext';

function UserForm() {
  const { addUser } = useUsers();

  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit, reset } = useForm(
    { name: '', email: '', role: 'user' },
    userValidationSchema
  );

  const onSubmit = async (formData) => {
    try {
      await addUser(formData);
      reset();
    } catch (error) {
      console.error('Error adding user:', error);
    }
  };

  return (
    <section className="user-form-section">
      <h2>Добавить пользователя</h2>
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit); }} className="user-form">
        <div className="form-group">
          <label htmlFor="name">Имя:</label>
          <input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            className={touched.name && errors.name ? 'error' : ''}
            placeholder="Введите имя"
            required
          />
          {touched.name && errors.name && (
            <span className="error-message">{errors.name}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            id="email"
            name="email"
            type="email"
            value={values.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            className={touched.email && errors.email ? 'error' : ''}
            placeholder="Введите email"
            required
          />
          {touched.email && errors.email && (
            <span className="error-message">{errors.email}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="role">Роль:</label>
          <select
            id="role"
            name="role"
            value={values.role}
            onChange={(e) => handleChange('role', e.target.value)}
          >
            <option value="user">Пользователь</option>
            <option value="admin">Админ</option>
          </select>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Сохранение...' : 'Добавить'}
        </button>
      </form>
    </section>
  );
}

// Простая схема валидации
const userValidationSchema = {
  name: (value) => {
    if (!value) return 'Имя обязательно';
    if (value.length < 2) return 'Имя должно содержать минимум 2 символа';
    return null;
  },
  email: (value) => {
    if (!value) return 'Email обязателен';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Некорректный email';
    return null;
  }
};

export default UserForm;
