import { useState, useCallback } from 'react'

export function useForm(initialValues = {}, validationSchema = null) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Валидация поля
  const validateField = useCallback((name, value) => {
    if (!validationSchema || !validationSchema[name]) return null
    
    try {
      return validationSchema[name](value)
    } catch (error) {
      return 'Ошибка валидации'
    }
  }, [validationSchema])

  // Валидация всей формы
  const validateForm = useCallback(async () => {
    if (!validationSchema) return true
    
    const newErrors = {}
    let isValid = true
    
    for (const fieldName in values) {
      if (validationSchema[fieldName]) {
        const error = validateField(fieldName, values[fieldName])
        if (error) {
          newErrors[fieldName] = error
          isValid = false
        }
      }
    }
    
    setErrors(newErrors)
    return isValid
  }, [values, validationSchema, validateField])

  // Обработка изменения поля
  const handleChange = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }))
    
    // Валидация при изменении, если поле уже было затронуто
    if (touched[name] && validationSchema) {
      const error = validateField(name, value)
      setErrors(prev => ({ ...prev, [name]: error || '' }))
    }
  }, [touched, validationSchema, validateField])

  // Обработка потери фокуса
  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }))
    
    // Валидация при потере фокуса
    if (validationSchema) {
      const error = validateField(name, values[name])
      setErrors(prev => ({ ...prev, [name]: error || '' }))
    }
  }, [validationSchema, validateField, values])

  // Отправка формы
  const handleSubmit = useCallback(async (onSubmit) => {
    setIsSubmitting(true)
    
    try {
      const isValid = await validateForm()
      if (isValid) {
        await onSubmit(values)
      }
    } catch (error) {
      console.error('Form submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }, [values, validateForm])

  // Сброс формы
  const reset = useCallback(() => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
    setIsSubmitting(false)
  }, [initialValues])

  // Установка значения поля
  const setFieldValue = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }))
  }, [])

  // Установка ошибки поля
  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({ ...prev, [name]: error }))
  }, [])

  // Проверка валидности формы
  const isValid = Object.keys(errors).length === 0 || 
                 Object.values(errors).every(error => !error)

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
  }
}
