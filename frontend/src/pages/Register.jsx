import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import api from '../api/client.js'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm()
  const navigate = useNavigate()
  const [apiError, setApiError] = useState(null)

  const onSubmit = async (data) => {
    setApiError(null)
    try {
      const payload = { username: data.username, email: data.email, password: data.password }
      await api.post('auth/register/', payload)
      navigate('/login')
    } catch (e) {
      const detail = e?.response?.data
      setApiError(typeof detail === 'string' ? detail : 'Registration failed')
    }
  }

  return (
    <div className="card">
      <h2>Register</h2>
      {apiError && <div className="error" role="alert">{apiError}</div>}
      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label>Username</label>
          <input {...register('username', { required: 'Username is required' })} />
          {errors.username && <div className="error">{errors.username.message}</div>}
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" {...register('email', {
            pattern: { value: /.+@.+\..+/, message: 'Enter a valid email' }
          })} />
          {errors.email && <div className="error">{errors.email.message}</div>}
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })} />
          {errors.password && <div className="error">{errors.password.message}</div>}
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input type="password" {...register('confirm_password', {
            validate: (v) => v === watch('password') || 'Passwords do not match'
          })} />
          {errors.confirm_password && <div className="error">{errors.confirm_password.message}</div>}
        </div>
        <div className="actions">
          <button className="btn" type="submit" disabled={isSubmitting}>Create account</button>
          <span>Already have an account? <Link className="link" to="/login">Login</Link></span>
        </div>
      </form>
    </div>
  )
}

