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
  const [tag_id, setTagId] = useState('');
  const [state, setState] = useState('');
  const [formError, setFormError] = useState('');
  const navigate = useNavigate();

  const UpdateNfcTag = async (id, e) => {
    e.preventDefault();

    // Prepare the data to send to the backend
    const body = { tag_id, state };

    try {
      // Send the form data to the backend using fetch or Axios
      const response = await fetch(`http://localhost:3001/updateNfcTag/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Handle success
        console.log('Nfc Tag updated successfully!');
        const jsonData = await response.json();
        alert(jsonData.message);
        navigate('/base/nfc-tables');
      } else {
        // Handle server errors
        console.error('Failed to update Nfc Tag');
        setFormError('Failed to update Nfc Tag. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('An error occurred. Please try again.');
    }
  };

  const fetchnfcTags = async (id) => {
    try {
      const response = await fetch(`http://localhost:3001/getNfcTag/${id}`, { method: 'GET' });
      if (response.ok) {
        const data = await response.json();
        setTagId(data.tag_id);
        setState(data.state);
      } else {
        console.error('Failed to fetch nfc tag');
      }
    } catch (error) {
      console.error('Error fetching nfc tags:', error);
    }
  };

  useEffect(() => {
    fetchnfcTags(id);
  }, [id]);

  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={8}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Update Nfc Tag</strong>
          </CCardHeader>
          <CCardBody>
            <CForm>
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
              <button className="btn btn-primary btn-block" onClick={(e) => UpdateNfcTag(id, e)}>Update NFC Tag</button>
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
