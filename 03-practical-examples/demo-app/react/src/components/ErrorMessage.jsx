function ErrorMessage({ error }) {
  return (
    <div className="error-message">
      <div className="error-icon">❌</div>
      <h3>Произошла ошибка</h3>
      <p>{error}</p>
      <button
        onClick={() => window.location.reload()}
        className="btn btn-primary"
      >
        Обновить страницу
      </button>
    </div>
  );
}

export default ErrorMessage;
