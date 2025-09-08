import React, { useState, useEffect } from 'react';
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CCollapse,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react';
import { useParams } from 'react-router-dom';

const ViewDetailsProduction = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState({});
  const [products, setProducts] = useState([]);
  const [roles, setRoles] = useState({});
  const [expandedProducts, setExpandedProducts] = useState({});

  useEffect(() => {
    fetchOrderDetails();
    fetchProducts(orderId);
  }, [orderId]);

  const fetchOrderDetails = async () => {
    console.log("fetch")
    try {
      const response = await fetch(`http://localhost:3001/getOrder/${orderId}`);
      if (response.ok) {
        const orderData = await response.json();
        setOrder(orderData);
      } else {
        console.error('Failed to fetch order details');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  const fetchProducts = async (orderId) => {
    try {
      const response = await fetch(`http://localhost:3001/getProductsByOrder?orderId=${orderId}`);
      if (response.ok) {
        const productData = await response.json();
        setProducts(productData);
      } else {
        console.error('Failed to fetch products');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchRoles = async (productId) => {
    try {
      const response = await fetch(`http://localhost:3001/getAgentsByProduct?productId=${productId}`);
      if (response.ok) {
        const roleData = await response.json();
        console.log('Fetched roles data:', roleData); // Debugging line
        setRoles((prev) => ({ ...prev, [productId]: roleData }));
      } else {
        console.error('Failed to fetch roles, status:', response.status);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };
  
  

  const toggleProduct = (productId) => {
    setExpandedProducts((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
    if (!expandedProducts[productId]) {
      fetchRoles(productId);
    }
  };

  return (
    <div className="container">
      <CCard>
        <CCardHeader>
          <h5>Order Details: {order.name}</h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol xs="12">
              <h5>Products</h5>
              <CTable hover>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Product Name</CTableHeaderCell>
                    <CTableHeaderCell>Quantity</CTableHeaderCell>
                    <CTableHeaderCell>Actions</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {products.map((product) => (
                    <React.Fragment key={product.productId}>
                      <CTableRow>
                        <CTableDataCell>{product.product_name}</CTableDataCell>
                        <CTableDataCell>{product.quantity}</CTableDataCell>
                        <CTableDataCell>
                          <CButton color="link" onClick={() => toggleProduct(product.productId)}>
                            {expandedProducts[product.productId] ? '▼' : '▶'}
                          </CButton>
                        </CTableDataCell>
                      </CTableRow>
                      <CTableRow>
                        <CTableDataCell colSpan="3">
                          <CCollapse visible={expandedProducts[product.productId]}>
                          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                            <CTable>
                              <CTableHead>
                                <CTableRow>
                                  <CTableHeaderCell>Role Name</CTableHeaderCell>
                                  <CTableHeaderCell>Agent Names</CTableHeaderCell>
                                </CTableRow>
                              </CTableHead>
                              <CTableBody>
                                {roles[product.productId] &&
                                  roles[product.productId].map((role) => (
                                    <CTableRow key={role.roleId}>
                                      <CTableDataCell>{role.roleName}</CTableDataCell>
                                      <CTableDataCell>
                                        {role.agents.map((agent) => agent.agentName).join(', ')}
                                      </CTableDataCell>
                                    </CTableRow>
                                  ))}
                              </CTableBody>
                            </CTable>
                            </div>
                          </CCollapse>
                        </CTableDataCell>
                      </CTableRow>
                    </React.Fragment>
                  ))}
                </CTableBody>
              </CTable>
            </CCol>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
       <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4> {/* Left end: Dashboard */}
       <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>  {/* Right end: Powered by Novation */}
     </div>
          </CRow>
        </CCardBody>
      </CCard>
    </div>
  );
};

export default ViewDetailsProduction;
