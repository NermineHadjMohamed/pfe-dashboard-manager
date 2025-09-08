import React, { useState } from 'react';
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

const FormControl = () => {
  const [parameter_name, setParameterName] = useState('');
  const [parameter_value, setParameterValue] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form inputs
    if (!parameter_name.trim() || !parameter_value.trim()) {
      setFormError('Please fill out all fields.');
      return;
    } else {
      setFormError(''); // Clear any previous error messages
    }

    // Prepare the data to send to the backend
    const body = {
      parameter_name,
      parameter_value,
    };

    try {
      // Send the form data to the backend using fetch or Axios
      const response = await fetch('http://localhost:3001/createParameter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Handle success
        console.log('parameter created successfully!');
        const jsonData = await response.json();
        alert(jsonData.message);
      } else {
        // Handle server errors
        console.error('Failed to create parameter');
        setFormError('Failed to create parameter. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('An error occurred. Please try again.');
    }
  };

  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={8}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Add Parameter</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <div className="mb-3">
                <CFormLabel htmlFor="parameterNameInput">Parameter Name</CFormLabel>
                <CFormInput
                  type="text"
                  id="parameterNameInput"
                  placeholder="Enter parameter name"
                  value={parameter_name}
                  onChange={(e) => setParameterName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <CFormLabel htmlFor="parameterNameInput">Parameter Value</CFormLabel>
                <CFormInput
                  type="text"
                  id="typeInput"
                  placeholder="Enter type"
                  value={parameter_value}
                  onChange={(e) => setParameterValue(e.target.value)}
                />
              </div>
              {formError && <div className="alert alert-danger">{formError}</div>}
              <CButton type="submit" color="primary" className="btn-block">
                Add Parameter
              </CButton>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default FormControl;
