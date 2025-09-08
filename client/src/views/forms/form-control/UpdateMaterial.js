import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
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
import {useNavigate} from 'react-router-dom'

const FormControl  = () => {
  const { id } = useParams(); // Retrieve the 'id' parameter from the URL
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [data, setData] = useState([])
 const navigate =useNavigate()
 //////////////////////////////////////////////////

  const UpdateMaterial = async (id, e) => {
    e.preventDefault();


    // Prepare the data to send to the backend
    const body = {
      name,
      quantity: parseInt(quantity), // Convert quantity to an integer if needed
      description,
    };

    try {
      // Send the form data to the backend using fetch or Axios
      const response = await fetch(`http://localhost:3001/UpdateMaterial/${ id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Handle success
        console.log('Material updated successfully!');
        const jsonData = await response.json();
        alert(jsonData.message)
        navigate('/base/tables')
        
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
  ////////////////////////////
  const fetchMaterial = async (id, e) => {
    try {
      const response = await fetch(`http://localhost:3001/getMaterial/${id}`, {method: 'GET'}); // Replace '/materials' with your endpoint
      if (response.ok) {
        const data = await response.json();
        setName(data.name)
        setQuantity(data.quantity)
        setDescription(data.description)
        
      } else {
        console.error('Failed to fetch materials');
      }
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  useEffect(() => {
    fetchMaterial(id);
  }, []);
  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={8}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Update Material</strong>
          </CCardHeader>
          
          <CCardBody>
            <CForm >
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
              <button className="btn btn-primary btn-block" onClick={(e) => UpdateMaterial(id, e)}>Update Material</button>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default FormControl ;