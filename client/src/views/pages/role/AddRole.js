import React, { useState } from 'react';
import {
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

const FormControl = () => {
  const [role_name, setRoleName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(''); // Success state

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form inputs
    if (!role_name.trim() || !description.trim()) {
      setFormError('Please fill all the fields.');
      return;
    } else {
      setFormError(''); // Clear any previous error messages
    }

    // Prepare the data to send to the backend
    const body = {
      role_name,
      description,
    };

    try {
      const response = await fetch('http://localhost:3001/createRole', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const jsonData = await response.json();

      if (response.ok) {
        // Handle success
        console.log('Role created successfully!');
        setFormSuccess(jsonData.message); // Set success message
    

        // Display success message and then reload the page after a delay
        setTimeout(() => {
          setFormSuccess(''); // Clear success message
          window.location.reload(); // Reload the page after 2 seconds
        }, 2000); // Delay in milliseconds
      } else {
        // Handle server errors
        console.error('Failed to create role:', jsonData.error);
        setFormError(jsonData.error);
        setFormSuccess(''); // Clear success message
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('An error occurred. Please try again.');
      setFormSuccess(''); // Clear success message
    }
  };

  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={8}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Add Role</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <div className="mb-3">
                <CFormLabel htmlFor="nameInput">Role Name</CFormLabel>
                <CFormInput
                  type="text"
                  id="nameInput"
                  placeholder="Enter role name"
                  value={role_name}
                  onChange={(e) => setRoleName(e.target.value)}
                />
              </div>
              
              <div className="mb-3">
                <CFormLabel htmlFor="descriptionInput">Description</CFormLabel>
                <CFormTextarea
                  id="descriptionInput"
                  placeholder="Enter description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {formError && <div className="alert alert-danger">{formError}</div>}
              {formSuccess && <div className="alert alert-success">{formSuccess}</div>} {/* Display success message */}
              <button className="btn btn-primary btn-block">Add Role</button>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
       <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4>
       <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>
     </div>
    </CRow>
  );
};

export default FormControl;
