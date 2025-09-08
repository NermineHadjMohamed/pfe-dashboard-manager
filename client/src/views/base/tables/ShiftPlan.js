import React, { useState, useEffect } from 'react';

// Progress Bar Component
const ProgressBar = ({ percentage }) => {
  return (
    <div style={{
      width: '100%',
      backgroundColor: '#e0e0df',
      borderRadius: '10px',
      margin: '10px 0'
    }}>
      <div
        style={{
          width: `${percentage}%`,
          backgroundColor: '#76c7c0',
          height: '20px',
          borderRadius: '10px',
          textAlign: 'center',
          color: 'white',
        }}
      >
        {percentage}%
      </div>
    </div>
  );
};

const App = () => {
  const [orderStatus, setOrderStatus] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Fetch the order status data with pagination
  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:3001/order-status?page=${currentPage}&limit=10`)
      .then((response) => response.json())
      .then((data) => {
        setOrderStatus(data.orders);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error('Error fetching order status:', error);
      })
      .finally(() => setLoading(false));
  }, [currentPage]);

  // Handle selection of an order to display details
  const handleOrderSelection = (companyName) => {
    const selected = orderStatus.find((order) => order.companyName === companyName);
    setSelectedOrder(selected);
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  return (
    <div style={{
      padding: '20px',
      maxWidth: '800px',
      margin: 'auto',
      backgroundColor: '#fff',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    }}>
      <h1 style={{ color: '#333', textAlign: 'center' }}>Order Production Status</h1>

      <div style={{ margin: '20px 0' }}>
        <h3>Select an Order to View Details:</h3>
        {loading ? (
          <div style={{ textAlign: 'center', fontSize: '20px', color: '#007bff' }}>Loading...</div>
        ) : (
          <div style={{
            display: 'flex',
            overflowX: 'auto', // Enable horizontal scrolling
            padding: '10px 0',
          }}>
            {orderStatus.map((order) => (
              <div
                key={order.companyName}
                style={{
                  backgroundColor: '#e9ecef',
                  borderRadius: '5px',
                  padding: '15px',
                  margin: '10px',
                  cursor: 'pointer',
                  minWidth: '200px', // Minimum width for each card
                  flexShrink: 0, // Prevent shrinking of cards
                  transition: 'background-color 0.3s, transform 0.3s',
                  boxShadow: '0 1px 5px rgba(0, 0, 0, 0.1)',
                }}
                onClick={() => handleOrderSelection(order.companyName)}
              >
                <h4>{order.companyName}</h4>
                <p>Status: {order.status}</p>
                <p>Completion: {order.completionPercentage}%</p>
                <p>Expected Finish: {new Date(order.expectedFinishDate).toLocaleDateString()}</p>
                <p>Days Remaining: {order.daysRemaining}</p>
                <p>Tasks Completed: {order.completedTasks} / {order.totalTasks}</p>
                <ProgressBar percentage={order.completionPercentage} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            margin: '0 5px',
            padding: '10px 15px',
            backgroundColor: currentPage === 1 ? 'blue' : 'blue',
            color: '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.3s',
          }}
        >
          Previous
        </button>
        <span style={{ margin: '0 10px', alignSelf: 'center' }}>Page {currentPage} of {totalPages}</span>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            margin: '0 5px',
            padding: '10px 15px',
            backgroundColor: currentPage === totalPages ? 'blue' : 'blue',
            color: '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.3s',
          }}
          onMouseOver={(e) => {
            if (currentPage !== totalPages) {
              e.target.style.backgroundColor = '#0056b3'; // Darker blue on hover
            }
          }}
          onMouseOut={(e) => {
            if (currentPage !== totalPages) {
              e.target.style.backgroundColor = '#007bff'; // Original blue
            }
          }}
        >
          Next
        </button>
      </div>

      {/* Display selected order details */}
      {selectedOrder && (
        <div style={{
          marginTop: '20px',
          backgroundColor: '#e9ecef',
          borderRadius: '5px',
          padding: '15px',
        }}>
          <h3>Details for {selectedOrder.companyName}</h3>
          <p><strong>Completion Percentage:</strong> {selectedOrder.completionPercentage}%</p>
          <p><strong>Status:</strong> {selectedOrder.status}</p>
          <p><strong>Expected Finish Date:</strong> {new Date(selectedOrder.expectedFinishDate).toLocaleDateString()}</p>
          <p><strong>Days Remaining:</strong> {selectedOrder.daysRemaining}</p>
          <p><strong>Tasks Completed:</strong> {selectedOrder.completedTasks} / {selectedOrder.totalTasks}</p>
          <ProgressBar percentage={selectedOrder.completionPercentage} />
        </div>
      )}
    </div>
  );
};

export default App;
