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

const OrderTable = () => {
  const navigate = useNavigate();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderToReject, setOrderToReject] = useState(null);
  const [userNames, setUserNames] = useState({});
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const recordsPerPage = 10;
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const npage = Math.ceil(total / 10);
  const numbers = [...Array(npage + 1).keys()].slice(1);

  const handleEditOrder = (orderId) => {
    navigate(`/pages/production/update/${orderId}`);
  };

  const handleViewDetails = (orderId) => {
    navigate(`/pages/production/viewDetails/${orderId}`);
  };

  const handleRejectOrder = async (orderId) => {
    try {
      const response = await fetch(`http://localhost:3001/rejectOrder/${orderId}`, {
        method: 'POST',
      });

      if (response.ok) {
        setOrders((prevOrders) => prevOrders.filter((order) => order._id !== orderId));
        console.log('Order rejected successfully');
      } else {
        console.error('Failed to reject order:', await response.text());
      }
    } catch (error) {
      console.error('Error rejecting order:', error);
    }
  };

  const showRejectConfirmation = (orderId) => {
    setOrderToReject(orderId);
    setShowConfirmation(true);
  };

  const confirmReject = () => {
    handleRejectOrder(orderToReject);
    setShowConfirmation(false);
  };

  const cancelReject = () => {
    setShowConfirmation(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [currentPage, searchTerm]);

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/getProductionPending?pageQuery=${currentPage}&limitQuery=${10}&searchTerm=${searchTerm}`,
        { method: 'GET' }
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
    }
  };
  const fetchAllUserNames = async (orders) => {
    try {
      const userNamesData = {};
      await Promise.all(orders.map(async (order) => {
        const response = await fetch(`http://localhost:3001/getClientByOrderId/${order._id}`);
        if (response.ok) {
          const userData = await response.json();
          userNamesData[order._id] = `${userData.fullName}`;
        } else {
          console.error('Failed to fetch client name for order ID:', order._id);
        }
      }));
      setUserNames(userNamesData);
    } catch (error) {
      console.error('Error fetching client names:', error);
    }
  };

  return (
    <div className="container">
      <CCard>
        <CCardHeader>
          <h5>Production Orders</h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol xs="12">
              <div className="text-end mb-3">
                <input
                  type="text"
                   className='form-control'
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                  }}
                  placeholder="Search Order Name"
                />
              </div>
              <CTable hover>
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>
                      Order Name
                    </CTableHeaderCell>
                    <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>
                      Details
                    </CTableHeaderCell>
                    <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>
                      Actions
                    </CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {orders.map((order) => (
                    <React.Fragment key={order._id}>
                      <CTableRow>
                      <CTableDataCell>{userNames[order._id] || 'Loading...'}</CTableDataCell>
                        <CTableDataCell>
                          <CButton color="primary" onClick={() => handleViewDetails(order._id)}>
                            View Details
                          </CButton>
                        </CTableDataCell>
                        <CTableDataCell>
                          <button
                            className="btn btn-sm btn-success mr-2 text-white"
                            onClick={() => handleEditOrder(order._id)}
                          >
                            Update
                          </button>
                          <button
                            className="btn btn-sm btn-danger text-white"
                            onClick={() => showRejectConfirmation(order._id)}
                          >
                            Reject
                          </button>
                          {showConfirmation && orderToReject === order._id && (
                            <div
                              style={{
                                position: 'absolute',
                                backgroundColor: '#fff',
                                border: '1px solid #ccc',
                                padding: '10px',
                                boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                                zIndex: 999,
                              }}
                            >
                              <p>Are you sure you want to reject this production order?</p>
                              <button
                                className="btn btn-sm btn-danger mr-2 text-white"
                                onClick={confirmReject}
                              >
                                Yes
                              </button>
                              <span style={{ marginRight: '20px' }}></span>
                              <button className="btn btn-sm btn-secondary text-white" onClick={cancelReject}>
                                No
                              </button>
                            </div>
                          )}
                        </CTableDataCell>
                      </CTableRow>
                    </React.Fragment>
                  ))}
                </CTableBody>
              </CTable>
              <nav>
                <ul className="pagination">
                  <li className="page-item">
                    <button className="page-link" onClick={prePage} disabled={currentPage === 1}>
                      Prev
                    </button>
                  </li>
                  {numbers.slice(currentPage - 1, currentPage + 4).map((n, i) => (
                    <li className={`page-item ${currentPage === n ? 'active' : ''}`} key={i}>
                      <button className="page-link mx-2" onClick={(e) => changeCPage(e, n)}>
                        {n}
                      </button>
                    </li>
                  ))}
                  <li className="page-item">
                    <button className="page-link" onClick={nextPage} disabled={currentPage === Math.ceil(total / 10)}>
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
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

  function prePage(e) {
    e.preventDefault();
    if (currentPage !== 1) {
      setCurrentPage(currentPage - 1);
    }
  }

  function changeCPage(e, id) {
    e.preventDefault();
    setCurrentPage(id);
  }

  function nextPage(e) {
    e.preventDefault();
    if (currentPage !== npage) {
      setCurrentPage(currentPage + 1);
    }
  }
};

export default OrderTable;
