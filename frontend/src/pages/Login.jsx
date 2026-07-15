import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import '../styles/login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect away from login page
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/catalog');
    }
  }, [isAuthenticated, navigate]);

  // Reset inputs when switching between login and signup
  useEffect(() => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  }, [isSignUp]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (isSignUp && !confirmPassword)) {
      setError('Please fill in all fields.');
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (isSignUp) {
        const data = await authAPI.register(email, password);
        setSuccess('Registration successful! Logging in...');
        
        // Short delay to let the user see the success animation
        setTimeout(() => {
          login(data.user.email, data.token, data.user.role);
          navigate('/catalog');
        }, 1200);
      } else {
        const data = await authAPI.login(email, password);
        login(data.user.email, data.token, data.user.role);
        
        // Redirect based on role
        if (data.user.role === 'ADMIN') {
          navigate('/admin');
        } else {
          navigate('/catalog');
        }
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-visual-bg">
        <div className="bg-glow bg-glow-1"></div>
        <div className="bg-glow bg-glow-2"></div>
      </div>
      
      <div className="login-card-container">
        <div className="login-card glass">
          <div className="login-header">
            <div className="brand-logo">
              <span className="brand-logo-icon">✚</span>
              <span className="brand-logo-text">MedX</span>
            </div>
            <h2>{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
            <p>{isSignUp ? 'Sign up to get access to the portal' : 'Access the Medical Catalog Portal'}</p>
          </div>

          {error && <div className="error-alert">{error}</div>}
          {success && <div className="success-alert">{success}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="doctor@medx.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            {isSignUp && (
              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="form-input"
                  disabled={isLoading}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary login-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="spinner"></span>
              ) : (
                isSignUp ? 'Sign Up' : 'Sign In'
              )}
            </button>
          </form>

          <div className="toggle-auth-container">
            <span>{isSignUp ? 'Already have an account? ' : "Don't have an account? "}</span>
            <button 
              type="button" 
              className="toggle-auth-btn" 
              onClick={() => setIsSignUp(!isSignUp)}
              disabled={isLoading}
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
          
          {!isSignUp && (
            <div className="login-footer">
              <p className="demo-accounts-title">Quick Access Credentials:</p>
              <div className="demo-accounts-list">
                <div className="demo-account">
                  <span><strong>Admin:</strong> admin@medx.com / admin123</span>
                </div>
                <div className="demo-account">
                  <span><strong>User:</strong> user@medx.com / user123</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
