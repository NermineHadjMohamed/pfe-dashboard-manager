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

const AddProductWithImage = () => {
  const [parameters, setParameters] = useState([]);
  const [product_name, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [product_price, setProductPrice] = useState('');
  const [image, setImage] = useState(null);
  const [document, setDocument] = useState(null);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);

  // Fetch available roles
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

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleAddParameter = () => {
    setParameters([...parameters, { name: '', value: '' }]);
  };

  const handleParameterChange = (index, field, value) => {
    const newParameters = [...parameters];
    newParameters[index][field] = value;
    setParameters(newParameters);
  };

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
    if (!product_name.trim() || !image || !document || !description || !product_price) {
      setFormError('Please fill all the fields.');
      return;
    } else {
      setFormError('');
    }
    if (selectedRoles.length === 0) {
      setFormError('Please select at least one role.');
      return;
    }
    if (parameters.length === 0 || parameters[0].name === '' || parameters[0].value === '') {
      setFormError('Please add at least one parameter.');
      return;
    }

    // Prepare form data to send in the request
    const formData = new FormData();
    formData.append('file', image);
    formData.append('document', document);
    formData.append('product_name', product_name);
    formData.append('description', description);
    formData.append('product_price', product_price);
    formData.append('parameters', JSON.stringify(parameters));  // Send parameters as JSON string
    formData.append('roles', JSON.stringify(selectedRoles));    // Send roles as JSON array

    try {
      // API call to create product
      const uploadResponse = await fetch('http://localhost:3001/createProduct', {
        method: 'POST',
        body: formData,
      });

      if (uploadResponse.ok) {
        const jsonData = await uploadResponse.json();
        setFormSuccess('Product created successfully.');
        setTimeout(() => {
          setFormSuccess('');
          window.location.reload(); // Reload after success
        }, 2000);
      } else {
        const errorData = await uploadResponse.json();
        setFormError(errorData.error || 'Failed to create product.');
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
          <h2 className='text-center mt-1'>Add product</h2>

          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="productNameInput">Product Name</CFormLabel>
            <CFormInput
              type="text"
              id="productNameInput"
              placeholder="Enter product name"
              value={product_name}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>

          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="descriptionInput">Description</CFormLabel>
            <CFormTextarea
              type="text"
              id="descriptionInput"
              placeholder="Enter description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="productpriceInput">Product Price</CFormLabel>
            <CFormInput
              type="text"
              id="productpriceInput"
              placeholder="Enter product price"
              value={product_price}
              onChange={(e) => setProductPrice(e.target.value)}
            />
          </div>

          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="imageInput">Upload Image</CFormLabel>
            <CFormInput
              type="file"
              id="imageInput"
              onChange={handleImageChange}
            />
          </div>

          <div className="mb-3 col-lg-6">
            <CFormLabel htmlFor="documentInput">Upload Document</CFormLabel>
            <CFormInput
              type="file"
              id="documentInput"
              onChange={(e) => setDocument(e.target.files[0])}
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

            {/* Selected roles display */}
            <div className="selected-roles mt-2">
              {selectedRoles.map((role) => (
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

          {/* Parameters input */}
          <div className="mb-3 col-lg-12">
            <h2>Quality Parameters</h2>
            {parameters.map((param, index) => (
              <div key={index} className="d-flex mb-2">
                <CFormInput
                  type="text"
                  placeholder="Parameter Name"
                  value={param.name}
                  onChange={(e) => handleParameterChange(index, 'name', e.target.value)}
                  className="me-2"
                />
                <CFormInput
                  type="text"
                  placeholder="Parameter Value"
                  value={param.value}
                  onChange={(e) => handleParameterChange(index, 'value', e.target.value)}
                />
              </div>
            ))}
            <CButton color="secondary" onClick={handleAddParameter}>
              Add +
            </CButton>
          </div>

          {formError && <div className="alert alert-danger">{formError}</div>}
          {formSuccess && <div className="alert alert-success">{formSuccess}</div>}

          <CButton color="primary" type="submit">Add Product</CButton>
        </CRow>
      </CForm>
    </div>
  );
};

export default AddProductWithImage;
