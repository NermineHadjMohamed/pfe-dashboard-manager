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
  const [role_name, setRoleName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [data, setData] = useState([])
 const navigate =useNavigate()
 //////////////////////////////////////////////////

  const UpdateRole = async (id, e) => {
    e.preventDefault();


    // Prepare the data to send to the backend
    const body = {
      role_name,
      description,
    };

    try {
      // Send the form data to the backend using fetch or Axios
      const response = await fetch(`http://localhost:3001/UpdateRole/${ id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Handle success
        console.log('Role updated successfully!');
        const jsonData = await response.json();
        alert(jsonData.message)
        navigate('/base/role-tables')
        
      } else {
        // Handle server errors
        console.error('Failed to create role');
        setFormError('Failed to create role. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('An error occurred. Please try again.');
    }
  };
  ////////////////////////////
  const fetchRole = async (id, e) => {
    try {
      const response = await fetch(`http://localhost:3001/getRole/${id}`, {method: 'GET'}); // Replace '/materials' with your endpoint
      if (response.ok) {
        const data = await response.json();
        setRoleName(data.role_name)
        setDescription(data.description)
        
      } else {
        console.error('Failed to fetch roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };

  useEffect(() => {
    fetchRole(id);
  }, []);
  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={8}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Update Role</strong>
          </CCardHeader>
          
          <CCardBody>
            <CForm >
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
              <button className="btn btn-primary btn-block" onClick={(e) => UpdateRole(id, e)}>Update Role</button>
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

export default FormControl ;
