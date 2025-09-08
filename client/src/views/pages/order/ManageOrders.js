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
  const [userNames, setUserNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [total, setTotal] = useState(0);
  const recordsPerPage = 10;
  const navigate = useNavigate();

  // Fetch orders when page or search term changes
  useEffect(() => {
    fetchOrders();
  }, [currentPage, searchTerm]);

  // Fetch the orders and user names
  const fetchOrders = async () => {
    setLoading(true); // Show loading while fetching data
    try {
      const response = await fetch(
        `http://localhost:3001/getOrderCreated?pageQuery=${currentPage}&limitQuery=${recordsPerPage}&searchTerm=${searchTerm}`
      );
      if (response.ok) {
        const ordersData = await response.json();
        setOrders(ordersData.data);
        setTotal(ordersData.total);
        await fetchAllUserNames(ordersData.data);
      } else {
        console.error('Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false); // Hide loading after fetching data
    }
  };
  

  // Fetch the user names for each order
  const fetchAllUserNames = async (orders) => {
    try {
      const userNamesData = {};
      await Promise.all(
        orders.map(async (order) => {
          const response = await fetch(
            `http://localhost:3001/getClientByOrderId/${order._id}`
          );
          if (response.ok) {
            const userData = await response.json();
            userNamesData[order._id] = `${userData.companyName}`;
          } else {
            console.error('Failed to fetch client name for order ID:', order._id);
          }
        })
      );
      setUserNames(userNamesData);
    } catch (error) {
      console.error('Error fetching client names:', error);
    }
  };

  const handleViewDetails = (orderId) => {
    navigate(`/pages/order/viewDetailsOrder/${orderId}`);
  };

  const handleViewCompanyInformation = (orderId) => {
    navigate(`/pages/CompanyInformation/${orderId}`);
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      const response = await fetch(
        `http://localhost:3001/setOrderAccepted/${orderId}`,
        { method: 'PUT' }
      );
      if (response.ok) {
        setFormSuccess('Order accepted');
        fetchOrders();
        setTimeout(() => setFormSuccess(''), 3000);
      } else {
        console.error('Failed to accept order');
      }
    } catch (error) {
      console.error('Error accepting order:', error);
    }
  };

  const handleRejectOrder = async (orderId) => {
    try {
      const response = await fetch(
        `http://localhost:3001/setOrderRejected/${orderId}`,
        { method: 'PUT' }
      );
      if (response.ok) {
        alert('Order rejected');
        fetchOrders();
      } else {
        console.error('Failed to reject order');
      }
    } catch (error) {
      console.error('Error rejecting order:', error);
    }
  };

  // Handle pagination logic
  const prePage = () => {
    if (currentPage !== 1) setCurrentPage(currentPage - 1);
  };

  const nextPage = () => {
    if (currentPage !== Math.ceil(total / recordsPerPage))
      setCurrentPage(currentPage + 1);
  };

  const changePage = (pageNum) => {
    setCurrentPage(pageNum);
  };

  return (
    <div className="container">
      <CCard>
        <CCardHeader>
          <h5>Manage Orders</h5>
        </CCardHeader>
        <CCardBody>
          {formSuccess && (
            <div className="alert alert-success" role="alert">
              {formSuccess}
            </div>
          )}
          <CRow>
            <CCol xs="12">
              <div className="text-end mb-3">
                <input
                  type="text"
                  className="form-control"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by Company Name"
                />
              </div>
              {loading ? (
                <p>Loading...</p>
              ) : orders.length > 0 ? (
                <>
                  <CTable hover>
                    <CTableHead>
                      <CTableRow>
                        <CTableHeaderCell>Company Name</CTableHeaderCell>
                        <CTableHeaderCell>Company Info</CTableHeaderCell>
                        <CTableHeaderCell>Details</CTableHeaderCell>
                        <CTableHeaderCell>Actions</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {orders.map((order) => (
                        <CTableRow key={order._id}>
                          <CTableDataCell>
                            {userNames[order._id] || 'Loading...'}
                          </CTableDataCell>
                          <CTableDataCell>
                            <CButton
                              className="btn btn-sm btn-info text-white"
                              onClick={() =>
                                handleViewCompanyInformation(order._id)
                              }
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
                              color="success"
                              className="text-white"
                              onClick={() => handleAcceptOrder(order._id)}
                            >
                              <FontAwesomeIcon icon={faCheck} />
                            </CButton>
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
                  <nav>
                    <ul className="pagination">
                      <li className="page-item">
                        <button
                          className="page-link"
                          onClick={prePage}
                          disabled={currentPage === 1}
                        >
                          Prev
                        </button>
                      </li>
                      {[...Array(Math.ceil(total / recordsPerPage)).keys()].map(
                        (n) => (
                          <li
                            key={n}
                            className={`page-item ${
                              currentPage === n + 1 ? 'active' : ''
                            }`}
                          >
                            <button
                              className="page-link"
                              onClick={() => changePage(n + 1)}
                            >
                              {n + 1}
                            </button>
                          </li>
                        )
                      )}
                      <li className="page-item">
                        <button
                          className="page-link"
                          onClick={nextPage}
                          disabled={currentPage === Math.ceil(total / recordsPerPage)}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                </>
              ) : (
                <p>No orders found</p>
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
