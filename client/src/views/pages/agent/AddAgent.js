import React, { useState, useEffect } from 'react';
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CRow,
} from '@coreui/react';

const AddAgent = () => {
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

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    if (selectedRole && !selectedRoles.includes(selectedRole)) {
      setSelectedRoles([...selectedRoles, selectedRole]);
    }
  };

  const removeRole = (roleToRemove) => {
    setSelectedRoles(selectedRoles.filter(role => role !== roleToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim() || selectedRoles.length === 0) {
      setFormError('Please fill out all fields.');
      return;
    }
  
    const body = {
      fullName,
      email,
      password,
      roles: selectedRoles  // Include roles in the body
    };
  
    try {
      const uploadResponse = await fetch('http://localhost:3001/createAgent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },  // Make sure Content-Type is correct
        body: JSON.stringify(body),  // Ensure you're sending valid JSON
      });
      
  
      if (uploadResponse.ok) {
        const jsonData = await uploadResponse.json();
        console.log('Agent ID:', jsonData.agent_id);
        setFormSuccess('Agent and roles created successfully.');
        setFullName('');
        setEmail('');
        setPassword('');
        setSelectedRoles([]);
        setFormError('');
        setTimeout(() => {
          setFormSuccess('');
          window.location.reload();
        }, 2000);
      } else {
        const errorData = await uploadResponse.json();
        setFormError(errorData.error || 'Failed to create agent. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('An error occurred. Please try again.');
    }
  };
  
  

  return (
    <div className="container">
      <CForm onSubmit={handleSubmit}>
        <CRow>
          <h2 className="text-center mt-1">Register Agent</h2>
          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="agentNameInput">Full Name</CFormLabel>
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
            >
              <option value="">Select roles</option>
              {roles.map((role) => (
                <option key={role._id} value={role._id}>
                  {role.role_name}
                </option>
              ))}
            </select>
            <div className="selected-roles mt-2">
              {selectedRoles.map((role) => (
                <span key={role} className="badge bg-primary me-2">
                  {roles.find((r) => r._id === role)?.role_name}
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
            Submit
          </button>
        </CRow>
      </CForm>
    </div>
  );
};

export default AddAgent;
