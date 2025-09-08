import { Link } from 'react-router-dom';
import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilLockLocked, cilUser } from '@coreui/icons';
import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State for password visibility

  const login = (e) => {
    e.preventDefault();

    fetch('http://localhost:3001/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.logged_in === true) {
          window.localStorage.setItem('token', data.token);
          window.location.href = './dashboard';
        }
      });
  };

  return (
    <div style={styles.container}>
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={6}>
            <CCardGroup>
              <CCard style={styles.card}>
                <CCardBody>
                  <CForm onSubmit={login} style={styles.form}>
                    <h1 style={styles.heading}>Login</h1>
                    <p style={styles.subText}>Sign In to your account</p>

                    <CInputGroup className="mb-3">
                      <CInputGroupText style={styles.inputIcon}>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        placeholder="E-mail"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={styles.input}
                        required
                      />
                    </CInputGroup>

                    <CInputGroup className="mb-4">
                      <CInputGroupText style={styles.inputIcon}>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type={showPassword ? 'text' : 'password'} // Toggle between 'text' and 'password'
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={styles.input}
                        required
                      />
                      <CInputGroupText
                        onClick={() => setShowPassword(!showPassword)}
                        style={styles.passwordToggle}
                      >
                        <FontAwesomeIcon
                          icon={showPassword ? faEyeSlash : faEye}
                        />
                      </CInputGroupText>
                    </CInputGroup>

                    <CRow>
                      <CCol xs={6}>
                        <CButton
                          color="primary"
                          className="px-4"
                          type="submit"
                          style={styles.button}
                        >
                          Login
                        </CButton>
                      </CCol>
                      <CCol xs={6} className="text-right">
                        <Link to="/forgot-password">
                          <CButton
                            color="link"
                            className="px-0"
                            style={styles.forgotPasswordLink}
                          >
                            Forgot password?
                          </CButton>
                        </Link>
                      </CCol>
                    </CRow>
                  </CForm>
                </CCardBody>
              </CCard>
            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  );
};

// Inline styles for enhanced UI
const styles = {
  container: {
    backgroundColor: '#f4f7f9',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
  },
  form: {
    padding: '30px',
    fontFamily: 'Arial, sans-serif',
  },
  heading: {
    fontSize: '24px',
    marginBottom: '10px',
    textAlign: 'center',
  },
  subText: {
    fontSize: '14px',
    marginBottom: '30px',
    color: '#6c757d',
    textAlign: 'center',
  },
  input: {
    padding: '10px 15px',
    fontSize: '16px',
    borderRadius: '6px',
    border: '1px solid #ccc',
    transition: 'border-color 0.3s ease',
  },
  inputIcon: {
    backgroundColor: '#f8f9fa',
  },
  button: {
    backgroundColor: '#007bff',
    borderRadius: '5px',
    border: 'none',
    fontSize: '16px',
    padding: '10px 20px',
    color: '#fff',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  buttonHover: {
    backgroundColor: '#0056b3',
  },
  forgotPasswordLink: {
    color: '#007bff',
    cursor: 'pointer',
  },
  passwordToggle: {
    backgroundColor: '#f8f9fa',
    cursor: 'pointer',
  },
};

export default Login;
