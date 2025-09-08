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
  const [parameter_name, setParameterName] = useState('');
  const [parameter_value, setParameterValue] = useState('');
  
  const [formError, setFormError] = useState('');
  const [data, setData] = useState([])
   const navigate =useNavigate()
 //////////////////////////////////////////////////

  const UpdateParameter = async (id, e) => {
    e.preventDefault();


    // Prepare the data to send to the backend
    const body = {
      parameter_name,
      parameter_value,
     
    };

    try {
      // Send the form data to the backend using fetch or Axios
      const response = await fetch(`http://localhost:3001/updateParameter/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Handle success
        console.log('Parameter updated successfully!');
        const jsonData = await response.json();
        alert(jsonData.message)
        navigate('/base/parameter-tables')
        
      } else {
        // Handle server errors
        console.error('Failed to create Parameter');
        setFormError('Failed to create parameter. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('An error occurred. Please try again.');
    }
  };
  ////////////////////////////
  const fetchParameters = async (id, e) => {
    try {
      const response = await fetch(`http://localhost:3001/getParameter/${id}`, {method: 'GET'});
      if (response.ok) {
        const data = await response.json();
        setParameterName(data.parameter_name)
        setParameterValue(data.value)

        
      } else {
        console.error('Failed to fetch parameters');
      }
    } catch (error) {
      console.error('Error fetching parameters:', error);
    }
  };

  useEffect(() => {
    fetchParameters (id);
  }, []);
  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={8}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong> Update Parameter</strong>
          </CCardHeader>
          <CCardBody>
            <CForm>
              <div className="mb-3">
                <CFormLabel htmlFor="parameterNameInput">Parameter Name</CFormLabel>
                <CFormInput
                  type="text"
                  id="parameterNameInput"
                  placeholder="Enter product name"
                  value={parameter_name}
                  onChange={(e) => setParameterName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <CFormLabel htmlFor="typeInput">Parameter Value</CFormLabel>
                <CFormInput
                  type="text"
                  id="typeInput"
                  placeholder="Enter type"
                  value={parameter_value}
                  onChange={(e) => setParameterValue(e.target.value)}
                />
              </div>
              
           
              <button className="btn btn-primary btn-block" onClick={(e) => UpdateParameter(id, e)}>Update Product</button>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default FormControl ;
