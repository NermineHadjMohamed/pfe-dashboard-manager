import React, { useState, useEffect } from 'react';
import {
  CButton,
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
import { useParams } from 'react-router-dom';

const OrderDetails = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState({});
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const response = await fetch(`http://localhost:3001/getOrder/${orderId}`);
      if (response.ok) {
        const orderData = await response.json();
        setOrder(orderData);
        fetchProducts(orderId);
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

  return (
    <div className="container">
      <CCard>
        <CCardHeader>
          <h5>Order Details: {order.orderName}</h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol xs="12">
              <h5>Products</h5>
              <CTable hover responsive className="table-bordered">
                <CTableHead>
                  <CTableRow >
                    <CTableHeaderCell>Product Name</CTableHeaderCell>
                    <CTableHeaderCell>Quantity</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {products.map((product) => (
                    <CTableRow key={product.productId}>
                      <CTableDataCell>{product.product_name}</CTableDataCell>
                      <CTableDataCell>{product.quantity}</CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCol>
          </CRow>
          <CRow className="mt-4">
            <CCol xs="12" className="d-flex justify-content-between">
             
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

export default OrderDetails;
