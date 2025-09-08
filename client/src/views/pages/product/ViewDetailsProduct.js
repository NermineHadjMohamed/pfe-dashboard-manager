import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react';

const ViewDetailsProduct = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [parameters, setParameters] = useState([]);
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await fetch(`http://localhost:3001/getProduct/${productId}`);
        if (response.ok) {
          const data = await response.json();
          console.log('Fetched Data:', data); // Log the data to check the structure
          setProduct(data.product);
          setParameters(data.productParam || []);
          setRoles(data.roles || []);
          console.log('Product Document Base64:', data.product?.document); // Log document data
        } else {
          console.error('Failed to fetch product details');
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      }
    };

    fetchProductDetails();
  }, [productId]);

  // Utility function to convert base64 to Blob and create object URL
  const getDocumentSrc = (documentData) => {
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
    return '';
  };

  return (
    <CRow>
      <CCol>
        <CCard className="shadow">
          <CCardHeader>
            <h4 className="mb-0">{product?.product_name || 'Product Details'}</h4>
          </CCardHeader>
          <CCardBody>
            <CRow>
              <CCol md={6} className="mb-3">
                <CCard>
                  <CCardBody>
                    <h5>Product Image</h5>
                    {product?.image ? (
                      <img
                        src={`data:image/png;base64,${product.image}`}
                        alt="Product"
                        style={{ width: '100%', height: 'auto' }}
                      />
                    ) : (
                      <p>No image available.</p>
                    )}
                  </CCardBody>
                </CCard>
              </CCol>
              <CCol md={6} className="mb-3">
                <CCard>
                  <CCardBody>
                    <h5>Product Document</h5>
                    {product?.document ? (
                      <iframe
                        src={getDocumentSrc(product.document)}
                        style={{ width: '100%', height: '600px' }}
                        title="Product Document"
                      />
                    ) : (
                      <p>No document available.</p>
                    )}
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>
            <CRow>
              <CCol md={6} className="mb-3">
                <CCard>
                  <CCardBody>
                    <h5>Product Quality Parameters</h5>
                    {parameters.length > 0 ? (
                      <CTable responsive>
                        <CTableHead color="light">
                          <CTableRow>
                            <CTableHeaderCell>Parameter Name</CTableHeaderCell>
                            <CTableHeaderCell>Parameter Value</CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>
                        <CTableBody>
                          {parameters.map((param) => (
                            <CTableRow key={param._id}>
                              <CTableDataCell>{param.parameter_name}</CTableDataCell>
                              <CTableDataCell>{param.parameter_value}</CTableDataCell>
                            </CTableRow>
                          ))}
                        </CTableBody>
                      </CTable>
                    ) : (
                      <p>No parameters available.</p>
                    )}
                  </CCardBody>
                </CCard>
              </CCol>
              <CCol md={6} className="mb-3">
                <CCard>
                  <CCardBody>
                    <h5>Product Roles</h5>
                    {roles.length > 0 ? (
                      <CTable responsive>
                        <CTableHead color="light">
                          <CTableRow>
                            <CTableHeaderCell>Role</CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>
                        <CTableBody>
                          {roles.map((role) => (
                            <CTableRow key={role._id}>
                              <CTableDataCell>{role.role_name || 'No Role Name'}</CTableDataCell>
                            </CTableRow>
                          ))}
                        </CTableBody>
                      </CTable>
                    ) : (
                      <p>No roles available.</p>
                    )}
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>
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

export default ViewDetailsProduct;
