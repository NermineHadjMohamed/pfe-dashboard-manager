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
//import {useNavigate} from 'react-router-dom'

const FormControl = () => {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  //const navigate =useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form inputs
    if (!name.trim()  || !quantity.trim()) {
      setFormError('Please enter both product name and quantity.');
      return;
    } else {
      setFormError(''); // Clear any previous error messages
    }

    // Prepare the data to send to the backend
    const body = {
      name,
      quantity: parseInt(quantity), // Convert quantity to an integer if needed
      description,
    };

    try {
      // Send the form data to the backend using fetch or Axios
      const response = await fetch('http://localhost:3001/createMaterial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Handle success
        console.log('Material created successfully!');
        const jsonData = await response.json();
        alert(jsonData.message)
        setName('');
     
        setQuantity('');
      
        setDescription('');
        
        
      } else {
        // Handle server errors
        console.error('Failed to create material');
        setFormError('Failed to create material. Please try again.');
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
            <strong>Add Material</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <div className="mb-3">
                <CFormLabel htmlFor="nameInput">Name</CFormLabel>
                <CFormInput
                  type="text"
                  id="nameInput"
                  placeholder="Enter material name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <CFormLabel htmlFor="quantityInput">Quantity</CFormLabel>
                <CFormInput
                  type="number"
                  id="quantityInput"
                  placeholder="Enter quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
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
              <button className="btn btn-primary btn-block" onClick={handleSubmit}>Add Material</button>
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
