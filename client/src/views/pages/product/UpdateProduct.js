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
  CFormTextarea,
  CRow,
} from '@coreui/react';

const FormControl = () => {
  const { id } = useParams();
  const [product_name, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [product_price, setProductPrice] = useState('');
  const [image, setImage] = useState(null);
  const [document, setDocument] = useState(null);
  const [newDocument, setNewDocument] = useState(null);
  const [newImage, setNewImage] = useState(null);
  const [parameters, setParameters] = useState([]);
  const [parametersToDelete, setParametersToDelete] = useState([]);
  const [formError, setFormError] = useState('');
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);


  const navigate = useNavigate();

  const handleImageChange = (e) => {
    setNewImage(e.target.files[0]);
  };
  
  const handleDocumentChange = (e) => {
    setNewDocument(e.target.files[0]);
  };
  
  
  const handleAddParameter = () => {
    const newParameter = {
      _id: null,  // No _id for new parameters
      parameter_name: '',
      parameter_value: ''
    };
    setParameters([...parameters, newParameter]);
  };
  
  

  const handleRemoveParameter = (index) => {
    const newParameters = [...parameters];
    const paramToRemove = newParameters.splice(index, 1)[0];
    if (paramToRemove && paramToRemove._id) {
      setParametersToDelete([...parametersToDelete, paramToRemove._id]);
    }
    setParameters(newParameters);
  };

  const handleParameterChange = (index, field, value) => {
    const newParameters = [...parameters];
    newParameters[index][field] = value;
    setParameters(newParameters);
  };

  const fetchProduct = async (id) => {
    try {
      const response = await fetch(`http://localhost:3001/getProduct/${id}`);
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched product data:', data);
        setProductName(data.product.product_name);
        setDescription(data.product.description);
        setProductPrice(data.product.product_price);
        setImage(data.product.image);
        setDocument(data.product.document);
        setParameters(data.product.parameters || []);
        setSelectedRoles(data.product.roles.map(role => role._id)); // Preselect roles
      } else {
        console.error('Failed to fetch product');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  };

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

  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    if (selectedRole) {
      if (selectedRoles.includes(selectedRole)) {
        // If already selected, remove the role
        setSelectedRoles(selectedRoles.filter(role => role !== selectedRole));
      } else {
        // If not selected, add the role
        setSelectedRoles([...selectedRoles, selectedRole]);
      }
    }
    console.log('Selected Roles:', selectedRoles); // Debugging
  };
  
  
  

  const removeRole = (roleToRemove) => {
    setSelectedRoles(selectedRoles.filter(role => role !== roleToRemove));
  };

  const updateProduct = async (id, e) => {
    e.preventDefault();
  
    // Validate form before submitting
    if (!validateForm()) {
      return;
    }
  
    const formData = new FormData();
    formData.append('product_name', product_name);
    formData.append('description', description);
    formData.append('product_price', product_price);
    
    if (newImage) formData.append('file', newImage);
    if (newDocument) formData.append('document', newDocument);
    
    formData.append('parameters', JSON.stringify(parameters));
    formData.append('parametersToDelete', JSON.stringify(parametersToDelete));
    formData.append('role_ids', JSON.stringify(selectedRoles)); // Make sure this is an array of valid ObjectId strings

    
    try {
      const response = await fetch(`http://localhost:3001/updateProduct/${id}`, {
        method: 'PUT',
        body: formData,
      });
      if (response.ok) {
        alert('Product updated successfully!');
        navigate('/base/products-tables');
      } else {
        const errorData = await response.json();
        setFormError('Failed to update product. Please try again.');
      }
    } catch (error) {
      setFormError('An error occurred. Please try again.');
    }
  };
  
  
  
  

  useEffect(() => {
    fetchRoles();
    fetchProduct(id);
  }, [id]);

  // Utility function to handle base64 image data
  const getImageSrc = (imageData) => {
    if (imageData) {
      return `data:image/png;base64,${imageData}`; // Change 'png' if needed based on the actual image type
    }
    return '';
  };

  // Utility function to handle base64 PDF data
  // If document data is base64 encoded
const getDocumentSrc = (documentData) => {
  try {
    if (documentData) {
      const byteCharacters = atob(documentData);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    }
  } catch (error) {
    console.error('Error decoding document data:', error);
  }
  return '';
};
const validateForm = () => {
  if (!product_name || !description || !product_price) {
    setFormError('Please fill in all required fields (Product Name, Description, and Price).');
    return false;
  }
  if (selectedRoles.length === 0) {
    setFormError('Please select at least one role.');
    return false;
  }
  if (parameters.length === 0) {
    setFormError('Please add at least one parameter.');
    return false;
  }
  if (parameters.some(param => !param.parameter_name || !param.parameter_value)) {
    setFormError('Please ensure all parameters have both a name and a value.');
    return false;
  }
  setFormError('');
  return true;
};


  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={8}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Update Product</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={(e) => updateProduct(id, e)}>
              <div className="mb-3">
                <CFormLabel htmlFor="productNameInput">Product Name</CFormLabel>
                <CFormInput
                  type="text"
                  id="productNameInput"
                  placeholder="Enter product name"
                  value={product_name}
                  onChange={(e) => setProductName(e.target.value)}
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
              <div className="mb-3">
                <CFormLabel htmlFor="productPriceInput">Product Price</CFormLabel>
                <CFormInput
                  type="text"
                  id="productPriceInput"
                  placeholder="Enter product price"
                  value={product_price}
                  onChange={(e) => setProductPrice(e.target.value)}
                />
              </div>

              {image && (
                <div className="mb-3">
                  <img src={getImageSrc(image)} alt="Product" style={{ width: '300px', height: 'auto' }} />
                </div>
              )}
              <div className="mb-3">
                <CFormLabel htmlFor="imageInput">Image</CFormLabel>
                <CFormInput type="file" id="imageInput" onChange={handleImageChange} />
              </div>

              {document && (
                <div className="mb-3">
                  <iframe src={getDocumentSrc(document)} style={{ width: '100%', height: '500px' }} title="Product Document" />
                </div>
              )}
              <div className="mb-3">
                <CFormLabel htmlFor="documentInput">Document</CFormLabel>
                <CFormInput type="file" id="documentInput" onChange={handleDocumentChange} />
              </div>

              <div className="mb-3">
  <h2>Quality Parameters</h2>
  {/* "+" button to add a new parameter */}
  <CButton color="success" onClick={handleAddParameter}>+ Add Parameter</CButton>
  {parameters.map((param, index) => (
    <div key={param._id || index} className="d-flex mb-2">
      <CFormInput
        type="text"
        placeholder="Parameter Name"
        value={param.parameter_name || ''}
        onChange={(e) => handleParameterChange(index, 'parameter_name', e.target.value)}
        className="me-2"
      />
      <CFormInput
        type="text"
        placeholder="Parameter Value"
        value={param.parameter_value || ''}
        onChange={(e) => handleParameterChange(index, 'parameter_value', e.target.value)}
        className="me-2"
      />
      <CButton color="danger" onClick={() => handleRemoveParameter(index)}>-</CButton>
    </div>
  ))}
  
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
                  {selectedRoles.map(role => (
                    <span key={role} className="badge bg-primary me-2">
                      {roles.find(r => r._id === role)?.role_name}
                      <button type="button" className="btn-close ms-1" aria-label="Close" onClick={() => removeRole(role)}></button>
                    </span>
                  ))}
                </div>
              </div>

              {formError && <div className="alert alert-danger">{formError}</div>}

              <CButton color="primary" type="submit">Update Product</CButton>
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
