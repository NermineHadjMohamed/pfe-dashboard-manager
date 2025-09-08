import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

const ResetPassword = () => {
  const { token } = useParams(); // Get token from URL
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(''); // Error state for validation
  const [loading, setLoading] = useState(false); // Loading state for better UX
  const [showPassword, setShowPassword] = useState(false); // State to toggle password visibility

  // Form validation function
  const validateForm = () => {
    if (!newPassword || !confirmPassword) {
      setError('Both password fields are required.'); // Updated error message for empty fields
      return false;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors
    setMessage(''); // Clear previous messages

    if (!validateForm()) return; // Exit if form validation fails

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/reset-password/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newPassword }),
      });

      const data = await response.json();
      setLoading(false);
      
      if (response.ok) {
        setMessage('Password successfully reset!');
      } else {
        setError(data.error || 'Error resetting password.');
      }
    } catch (error) {
      setLoading(false);
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Reset Your Password</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputContainer}>
          <input
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter your new password"
            style={styles.input}
            required
            minLength={8}
            autoComplete="new-password"
          />
          <span onClick={() => setShowPassword(!showPassword)} style={styles.icon}>
            <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
          </span>
        </div>

        <div style={styles.inputContainer}>
          <input
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your new password"
            style={styles.input}
            required
            autoComplete="new-password"
          />
          <span onClick={() => setShowPassword(!showPassword)} style={styles.icon}>
            <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
          </span>
        </div>

        {error && <p style={styles.error}>{error}</p>} {/* Display error messages */}
        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
      {message && <p style={styles.message}>{message}</p>}
    </div>
  );
};

// Inline styles
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f9fafc',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  title: {
    marginBottom: '20px',
  },
  form: {
    backgroundColor: '#fff',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    width: '100%',
    maxWidth: '400px',
    display: 'flex',
    flexDirection: 'column',
  },
  inputContainer: {
    position: 'relative', // Needed for positioning the icon
  },
  input: {
    padding: '12px 15px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    marginBottom: '20px',
    transition: 'border 0.3s ease',
    width: '100%',
  },
  icon: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    cursor: 'pointer',
    fontSize: '20px',
    color: '#3b82f6', // Change icon color as needed
  },
  button: {
    padding: '12px 15px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  message: {
    marginTop: '20px',
    fontSize: '16px',
    color: '#10b981', // Success message color
    textAlign: 'center',
  },
  error: {
    color: '#f87171', // Error message color
    marginBottom: '20px',
    fontSize: '14px',
    textAlign: 'center',
  },
};

export default ResetPassword;
