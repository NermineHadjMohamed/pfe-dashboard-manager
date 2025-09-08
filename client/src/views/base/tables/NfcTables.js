import React from 'react';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableCaption,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CButton,
} from '@coreui/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';

const Tables = () => {
  const navigate = useNavigate();
  const [nfcTags, setNfcTags] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [nfcTagToDelete, setNfcTagToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const recordsPerPage = "10";
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const npage = Math.ceil(total / 10);
  const numbers = [...Array(npage + 1).keys()].slice(1);
  const [formError, setFormError] = useState('');

  const handleDeleteNfcTag = async (nfcTagId) => {
    const nfcTagToDelete = nfcTags.find(tag => tag._id === nfcTagId);

    // Check if the NFC tag is active
    if (nfcTagToDelete.state === 'active') {
      // Display error message
      setFormError('Cannot delete an active NFC tag.');
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/deleteNfcTag/${nfcTagId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setNfcTags(prevNfcTags => prevNfcTags.filter(nfcTag => nfcTag._id !== nfcTagId));
        console.log('Nfc Tag deleted successfully');
        setFormError(''); // Clear error if successful
      } else {
        console.error('Failed to delete Nfc Tag');
      }
    } catch (error) {
      console.error('Error deleting equipment:', error);
    }
  };

  const fetchNfcTags = async () => {
    try {
      const response = await fetch(`http://localhost:3001/get-nfctages?pageQuery=${currentPage}&limitQuery=${10}&searchTerm=${searchTerm}`, { method: 'GET' });
      if (response.ok) {
        const nfcTagsData = await response.json();
        setNfcTags(nfcTagsData.data);
        setTotal(nfcTagsData.total);
        setFormError(''); // Clear error on new fetch
      } else {
        console.error('Failed to fetch nfc Tags');
      }
    } catch (error) {
      console.error('Error fetching nfc tags:', error);
    }
  };

  const showDeleteConfirmation = (nfcTagId) => {
    setNfcTagToDelete(nfcTagId);
    setShowConfirmation(true);
  };

  const confirmDelete = () => {
    handleDeleteNfcTag(nfcTagToDelete);
    setShowConfirmation(false);
  };

  const cancelDelete = () => {
    setShowConfirmation(false);
  };

  const handleEditNfcTag = (nfcTagId) => {
    navigate(`/pages/nfcTag/update/${nfcTagId}`);
  };

  useEffect(() => {
    fetchNfcTags();
  }, [currentPage, searchTerm]);

  return (
    <CRow>
      <CCol>
        <div className='text-end mb-3'>
          <input type='text' className='form-control' onChange={(e) => { setSearchTerm(e.target.value); setFormError(''); }} placeholder="Search Nfc Tag Name" />
        </div>
        <CCard className="shadow">
          <CCardHeader>
            <h4 className="mb-0">Nfc Tag </h4>
          </CCardHeader>
          <CCardBody>
            {formError && <div className="alert alert-danger">{formError}</div>} {/* Display error message */}
            <CTable responsive hover>
              <CTableHead color="white" className="text-white">
                <CTableRow>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Tag Id </CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>State</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {nfcTags.map((nfcTag) => (
                  <CTableRow key={nfcTag._id}>
                    <CTableDataCell>{nfcTag.tag_id}</CTableDataCell>
                    <CTableDataCell>{nfcTag.state}</CTableDataCell>
                    <CTableDataCell>
                      <button className="btn btn-sm btn-success mr-2 text-white" onClick={() => handleEditNfcTag(nfcTag._id)} style={{ padding: '5px 10px' }}>
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      <button className="btn btn-sm btn-danger text-white" onClick={() => showDeleteConfirmation(nfcTag._id)} style={{ padding: '5px 10px', marginLeft: '10px' }}>
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                      {showConfirmation && nfcTagToDelete === nfcTag._id && (
                        <div style={{
                          position: 'absolute',
                          backgroundColor: '#fff',
                          border: '1px solid #ccc',
                          padding: '10px',
                          boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                          zIndex: 999,
                        }}>
                          <p>Are you sure you want to delete this NFC Tag?</p>
                          <button className="btn btn-sm btn-danger mr-2" onClick={confirmDelete}>Yes</button>
                          <span style={{ marginRight: '20px' }}></span>
                          <button className="btn btn-sm btn-secondary" onClick={cancelDelete}>No</button>
                        </div>
                      )}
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
                {numbers.slice(currentPage - 1, currentPage + 4).map((n, i) => (
                  <li className={`page-item ${currentPage === n ? 'active' : ''}`} key={i}>
                    <button className='page-link mx-2' onClick={(e) => changeCPage(e, n)}>
                      {n}
                    </button>
                  </li>
                ))}
                <li className='page-item'>
                  <button className='page-link' onClick={nextPage} disabled={currentPage === Math.ceil(total / 10)}>
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </CCardBody>
        </CCard>
      </CCol>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
        <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4>
        <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>
      </div>
    </CRow>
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
}

export default Tables;
