import { ref, computed } from 'vue';

export function useForm(initialValues = {}, validationSchema = null) {
  const values = ref({ ...initialValues });
  const errors = ref({});
  const touched = ref({});
  const isSubmitting = ref(false);

  // Инициализируем touched для всех полей
  Object.keys(initialValues).forEach(key => {
    touched.value[key] = false;
  });

  // Валидация поля
  const validateField = (name, value) => {
    if (!validationSchema || !validationSchema[name]) return null;

    try {
      return validationSchema[name](value);
    } catch (error) {
      return 'Ошибка валидации';
    }
  };

  // Валидация всей формы
  const validateForm = async () => {
    if (!validationSchema) return true;

    const newErrors = {};
    let isValid = true;

    for (const fieldName in values.value) {
      if (validationSchema[fieldName]) {
        const error = validateField(fieldName, values.value[fieldName]);
        if (error) {
          newErrors[fieldName] = error;
          isValid = false;
        }
      }
    }

    errors.value = newErrors;
    return isValid;
  };

  // Обработка изменения поля
  const handleChange = (name, value) => {
    values.value[name] = value;

    // Валидация при изменении, если поле уже было затронуто
    if (touched.value[name] && validationSchema) {
      const error = validateField(name, value);
      errors.value[name] = error || '';
    }
  };

  // Обработка потери фокуса
  const handleBlur = (name) => {
    touched.value[name] = true;

    // Валидация при потере фокуса
    if (validationSchema) {
      const error = validateField(name, values.value[name]);
      errors.value[name] = error || '';
    }
  };

  // Отправка формы
  const handleSubmit = async (onSubmit) => {
    isSubmitting.value = true;

    try {
      const isValid = await validateForm();
      if (isValid) {
        await onSubmit(values.value);
        // Сбрасываем форму после успешной отправки
        reset();
      }
    } catch (error) {
      console.error('Form submission error:', error);
      // Не сбрасываем форму при ошибке, но сбрасываем состояние отправки
      isSubmitting.value = false;
    } finally {
      isSubmitting.value = false;
    }
  };

  // Сброс формы
  const reset = () => {
    values.value = { ...initialValues };
    errors.value = {};
    // Сбрасываем touched для всех полей
    Object.keys(initialValues).forEach(key => {
      touched.value[key] = false;
    });
    isSubmitting.value = false;
  };

  // Установка значения поля
  const setFieldValue = (name, value) => {
    values.value[name] = value;
  };

  // Установка ошибки поля
  const setFieldError = (name, error) => {
    errors.value[name] = error;
  };

  // Проверка валидности формы
  const isValid = computed(() => {
    return Object.keys(errors.value).length === 0 ||
      Object.values(errors.value).every(error => !error);
  });

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldValue,
    setFieldError,
    validateField,
    validateForm
  };
}
