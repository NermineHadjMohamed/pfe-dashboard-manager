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
import { useNavigate } from 'react-router-dom';
import { faEye, faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userNames, setUserNames] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const recordsPerPage = 10;

  const navigate = useNavigate();

  useEffect(() => {
    fetchAcceptedOrders();
  }, [currentPage, searchTerm]);

  const fetchAcceptedOrders = async () => {
    setLoading(true); // Show loading state
    try {
      const response = await fetch(
        `http://localhost:3001/getOrderAccepted?page=${currentPage}&limit=${recordsPerPage}&searchTerm=${searchTerm}`
      );
      if (response.ok) {
        const ordersData = await response.json();
        setOrders(ordersData.data);
        setTotal(ordersData.total);
        await fetchAllUserNames(ordersData.data);  // Fetch client names after fetching orders
      } else {
        console.error('Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false); // Hide loading state
    }
  };

  const fetchAllUserNames = async (orders) => {
    try {
      const userNamesData = {};
      await Promise.all(orders.map(async (order) => {
        const response = await fetch(`http://localhost:3001/getClientByOrderId/${order._id}`);
        if (response.ok) {
          const userData = await response.json();
          userNamesData[order._id] = userData.companyName; // Get company name
        } else {
          console.error('Failed to fetch client name for order ID:', order._id);
        }
      }));
      setUserNames(userNamesData);
    } catch (error) {
      console.error('Error fetching client names:', error);
    }
  };

  const handleViewDetails = (orderId) => {
    navigate(`/pages/order/viewDetailsOrder/${orderId}`);
  };

  const handleViewCompanyInformations = (orderId) => {
    navigate(`/pages/CompanyInformation/${orderId}`);
  };

  const handleRejectOrder = async (orderId) => {
    try {
      const response = await fetch(`http://localhost:3001/setOrderRejected/${orderId}`, {
        method: 'PUT',
      });
      if (response.ok) {
        alert('Order rejected');
        fetchAcceptedOrders(); // Re-fetch the accepted orders after rejecting an order
      } else {
        console.error('Failed to reject order');
      }
    } catch (error) {
      console.error('Error rejecting order:', error);
    }
  };

  return (
    <div className="container">
      <CCard>
        <CCardHeader>
          <h5>Manage Accepted Orders</h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol xs="12">
              <input
                type="text"
                className="form-control mb-3"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Company Name"
              />
              {loading ? (
                <p>Loading...</p>
              ) : (
                <CTable hover>
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>Order Name</CTableHeaderCell>
                      <CTableHeaderCell>State</CTableHeaderCell>
                      <CTableHeaderCell>Company Information</CTableHeaderCell>
                      <CTableHeaderCell>Details</CTableHeaderCell>
                      <CTableHeaderCell>Actions</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {orders.map((order) => (
                      <CTableRow key={order._id}>
                        <CTableDataCell>{userNames[order._id] || 'Loading...'}</CTableDataCell>
                        <CTableDataCell>{order.orderStatus}</CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            className="btn btn-sm btn-info text-white"
                            onClick={() => handleViewCompanyInformations(order._id)}
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </CButton>
                        </CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            className="btn btn-sm btn-info text-white"
                            onClick={() => handleViewDetails(order._id)}
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </CButton>
                        </CTableDataCell>
                        <CTableDataCell>
                          <CButton
                            color="danger"
                            className="text-white"
                            onClick={() => handleRejectOrder(order._id)}
                          >
                            <FontAwesomeIcon icon={faTimes} />
                          </CButton>
                        </CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>
              )}
            </CCol>
          </CRow>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
            <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4> {/* Left end: Dashboard */}
            <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>  {/* Right end: Powered by Novation */}
          </div>
        </CCardBody>
      </CCard>
    </div>
  );
};

export default ManageOrders;
