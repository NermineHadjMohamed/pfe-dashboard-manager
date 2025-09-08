import React, { useEffect, useState } from 'react';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CTableDataCell
} from '@coreui/react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faEye } from '@fortawesome/free-solid-svg-icons';
import { Modal, Button } from 'react-bootstrap';

const Tables = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const recordsPerPage = 10;

  const handleDeleteProduct = async (productId) => {
    try {
      const response = await fetch(`http://localhost:3001/deleteProduct/${productId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        fetchProducts(); // Refresh the list of products
        console.log('Product deleted successfully');
      } else {
        console.error('Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };
  
  const fetchProducts = async () => {
    try {
      const response = await fetch(`http://localhost:3001/get-products?pageQuery=${currentPage}&limitQuery=${recordsPerPage}&searchTerm=${searchTerm}`, { method: 'GET' });
      if (response.ok) {
        const productsData = await response.json();
        setProducts(productsData.products);
        setTotal(productsData.total);
      } else {
        console.error('Failed to fetch products');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const showDeleteConfirmation = (productId) => {
    setProductToDelete(productId);
    setShowConfirmation(true);
  };

  const confirmDelete = () => {
    handleDeleteProduct(productToDelete);
    setShowConfirmation(false);
  };

  const cancelDelete = () => {
    setShowConfirmation(false);
  };

  const handleEditProduct = (productId) => {
    navigate(`/pages/product/update/${productId}`);
  };

  const openDetailsPage = (productId) => {
    navigate(`/pages/product/ViewDetailsProduct/${productId}`);
  };

  useEffect(() => {
    fetchProducts();
  }, [currentPage, searchTerm]);

  const prePage = (e) => {
    e.preventDefault();
    if (currentPage !== 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const nextPage = (e) => {
    e.preventDefault();
    if (currentPage !== npage) {
      setCurrentPage(currentPage + 1);
    }
  };

  const npage = Math.ceil(total / recordsPerPage);
  const numbers = [...Array(npage).keys()].map(n => n + 1);

  return (
    <CRow>
      <CCol>
        <div className='text-end mb-3'>
          <input
            type='text'
            className='form-control'
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on new search
            }}
            placeholder="Search Product Name"
          />
        </div>
        <CCard className="shadow">
          <CCardHeader>
            <h4 className="mb-0">Products</h4>
          </CCardHeader>
          <CCardBody>
            <CTable responsive hover>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Product Name</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Description</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Product Price</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {products.map((product) => (
                  <CTableRow key={product._id}>
                    <CTableDataCell>{product.product_name || 'N/A'}</CTableDataCell>
                    <CTableDataCell>{product.description || 'N/A'}</CTableDataCell>
                    <CTableDataCell>{product.product_price || 'N/A'}</CTableDataCell>
                    <CTableDataCell>
                      <button
                         className="btn btn-sm btn-info mr-2 text-white"
                        onClick={() => openDetailsPage(product._id)}
                        style={{ padding: '5px 10px' }}
                      >
                        <FontAwesomeIcon icon={faEye} />
                      </button>
                      <button
                        className="btn btn-sm btn-success mr-2 text-white"
                        onClick={() => handleEditProduct(product._id)}
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      <button
                        className="btn btn-sm btn-danger text-white"
                        onClick={() => showDeleteConfirmation(product._id)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
            <nav>
              <ul className='pagination'>
                <li className='page-item'>
                  <button className='page-link' onClick={prePage} disabled={currentPage === 1}>
                    Prev
                  </button>
                </li>
                {numbers.slice(Math.max(currentPage - 2, 0), currentPage + 3).map((n) => (
                  <li className={`page-item ${currentPage === n ? 'active' : ''}`} key={n}>
                    <button className='page-link' onClick={() => setCurrentPage(n)}>
                      {n}
                    </button>
                  </li>
                ))}
                <li className='page-item'>
                  <button className='page-link' onClick={nextPage} disabled={currentPage === npage}>
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </CCardBody>
        </CCard>
        {/* Delete Confirmation Modal */}
        <Modal show={showConfirmation} onHide={cancelDelete}>
          <Modal.Header closeButton>
            <Modal.Title>Confirm Deletion</Modal.Title>
          </Modal.Header>
          <Modal.Body>Are you sure you want to delete this product?</Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={cancelDelete}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete
            </Button>
          </Modal.Footer>
        </Modal>
      </CCol>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
        <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4>
        <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>
      </div>
    </CRow>
  );
};

export default Tables;
