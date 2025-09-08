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
  CRow,
} from '@coreui/react';

const FormControl = () => {
  const [tag_id, setTagId] = useState('');
  const [state, setState] = useState('inactive'); // Set initial state to "inactive"
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form inputs
    if (!tag_id.trim() || !state.trim()) {
      setFormError('Please fill out all fields.');
      return;
    } else {
      setFormError(''); // Clear any previous error messages
    }

    // Prepare the data to send to the backend
    const body = { tag_id, state };

    try {
      // Send the form data to the backend using fetch or Axios
      const response = await fetch('http://localhost:3001/createNfcTag', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Handle success
        console.log('NFC tag created successfully!');
        const jsonData = await response.json();
        alert(jsonData.message);
        setTagId('');
      } else {
        // Handle server errors
        console.error('Failed to create NFC tag');
        setFormError('Failed to create NFC tag. Please try again.');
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
            <strong>Add NFC Tag</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <div className="mb-3">
                <CFormLabel htmlFor="tagIdInput">Tag Id</CFormLabel>
                <CFormInput
                  type="text"
                  id="tagIdInput"
                  placeholder="Enter Tag Id"
                  value={tag_id}
                  onChange={(e) => setTagId(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <CFormLabel htmlFor="stateInput">State</CFormLabel>
                <CFormInput
                  type="text"
                  id="stateInput"
                  placeholder="Enter state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  readOnly // Make the input read-only
                />
              </div>
              
              {formError && <div className="alert alert-danger">{formError}</div>}
              <button className="btn btn-primary btn-block" type="submit">Add NFC Tag</button>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
       <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4> {/* Left end: Dashboard */}
       <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>  {/* Right end: Powered by Novation */}
     </div>
    </CRow>
  );
};

export default FormControl;
