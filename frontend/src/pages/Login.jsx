import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import api from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [apiError, setApiError] = useState(null)

  const onSubmit = async (data) => {
    setApiError(null)
    try {
      const res = await api.post('auth/login/', data)
      login(res.data.access)
      navigate('/')
    } catch (e) {
      setApiError(e?.response?.data?.detail || 'Login failed')
    }
  }

  return (
    <div className="card">
      <h2>Login</h2>
      {apiError && <div className="error" role="alert">{apiError}</div>}
      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label>Username</label>
          <input {...register('username', { required: 'Username is required' })} />
          {errors.username && <div className="error">{errors.username.message}</div>}
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" {...register('password', { required: 'Password is required' })} />
          {errors.password && <div className="error">{errors.password.message}</div>}
        </div>
        <div className="actions">
          <button className="btn" type="submit" disabled={isSubmitting}>Login</button>
          <span>Don't have an account? <Link className="link" to="/register">Register</Link></span>
        </div>
      </form>
    </div>
  )
}

