import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CRow,
} from '@coreui/react';

const FormControl = () => {
  const { id } = useParams(); // Retrieve the 'id' parameter from the URL
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Fetch roles from the server
  const fetchRoles = async () => {
    try {
      const response = await fetch('http://localhost:3001/getAllRoles');
      if (response.ok) {
        const roleData = await response.json();
        setRoles(roleData);
      } else {
        console.error('Failed to fetch roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };
  
  // Fetch agent data
  const fetchAgent = async () => {
    try {
      const response = await fetch(`http://localhost:3001/getAgent/${id}`);
      if (response.ok) {
        const agentData = await response.json();
        setFullName(agentData.fullName);
        setEmail(agentData.email);
        setPassword(agentData.password);
        setSelectedRoles(agentData.roles || []); // Handle if roles are undefined
      } else {
        console.error('Failed to fetch agent data');
      }
    } catch (error) {
      console.error('Error fetching agent data:', error);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchAgent();
  }, [id]);

  // Handle role selection
  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    if (selectedRole && !selectedRoles.includes(selectedRole)) {
      setSelectedRoles([...selectedRoles, selectedRole]);
    }
  };

  // Remove selected role
  const removeRole = (roleToRemove) => {
    setSelectedRoles(selectedRoles.filter(role => role !== roleToRemove));
  };

  // Update agent details
  const updateAgent = async (e) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !password.trim() || selectedRoles.length === 0) {
      setFormError('Please fill out all fields and select at least one role.');
      return;
    }

    const body = {
      fullName,
      email,
      password,
      roles: selectedRoles,
    };

    try {
      const response = await fetch(`http://localhost:3001/updateAgent/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const jsonData = await response.json();
        setFormSuccess(jsonData.message);
        setTimeout(() => {
          setFormSuccess('');
          navigate('/base/agent-tables');
        }, 2000);
      } else {
        const errorData = await response.json();
        setFormError(errorData.error || 'Failed to update agent. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('An error occurred. Please try again.');
    }
  };

  return (
    <div className="container">
      <CForm onSubmit={updateAgent}>
        <CRow>
          <h2 className='text-center mt-1'>Update Agent</h2>
          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="agentNameInput">Name</CFormLabel>
            <CFormInput
              type="text"
              id="agentNameInput"
              placeholder="Enter Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="emailInput">E-Mail</CFormLabel>
            <CFormInput
              type="email"
              id="emailInput"
              placeholder="Enter E-Mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="passwordInput">Set Password</CFormLabel>
            <CFormInput
              type="text"
              id="passwordInput"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <CFormLabel htmlFor="roleSelect">Select Roles</CFormLabel>
            <select
              id="roleSelect"
              className="form-control"
              onChange={handleRoleChange}
              value=""
            >
              <option value="">Select roles</option>
              {roles.length > 0 ? (
                roles.map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.role_name}
                  </option>
                ))
              ) : (
                <option value="">No roles available</option>
              )}
            </select>
            <div className="selected-roles mt-2">
              {selectedRoles.map(role => (
                <span key={role} className="badge bg-primary me-2">
                  {roles.find(r => r._id === role)?.role_name}
                  <button
                    type="button"
                    className="btn-close ms-1"
                    aria-label="Close"
                    onClick={() => removeRole(role)}
                  ></button>
                </span>
              ))}
            </div>
          </div>
          {formError && <div className="alert alert-danger">{formError}</div>}
          {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
          <button type="submit" className="btn btn-primary btn-block">
            Update Agent
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
            <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4> {/* Left end: Dashboard */}
            <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>  {/* Right end: Powered by Novation */}
          </div>
        </CRow>
      </CForm>
    </div>
  );
};

export default FormControl;
