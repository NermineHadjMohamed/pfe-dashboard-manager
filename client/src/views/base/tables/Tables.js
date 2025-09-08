import React from 'react'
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
} from '@coreui/react'
import { DocsExample } from 'src/components'
import{ useEffect, useState } from 'react';
import {useNavigate} from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEdit, faTrash } from '@fortawesome/free-solid-svg-icons'

//import ConfirmationPopup from '../popups/ConfirmationPopup'



  

const Tables = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState(null);
  const [currentPage,setCurrentPage]=useState(1);
  const [searchTerm, setSearchTerm] = useState('')
  const [total, setTotal] = useState(0)
  const recordsPerPage="10";
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  // Math.ceil(12.7) = 13 
  const npage = Math.ceil(total / recordsPerPage) // total / limit ### 127 / 10
  const numbers = [...Array(npage + 1).keys()].slice(1)
  
   // Function to fetch materials data from the backend
   const handleDeleteMaterial = async (materialId) => {
    try {
      const response = await fetch(`http://localhost:3001/deleteMaterial/${materialId}`, {

        method: 'DELETE'
      });

      if (response.ok) {
        setMaterials(prevMaterials => prevMaterials.filter(material => material._id !== materialId));
        console.log('Material deleted successfully');
      } else {
        console.error('Failed to delete material');
      }
    } catch (error) {
      console.error('Error deleting material:', error);
    }
  };
  
  const fetchMaterials = async (e) => {
    try {
      const response = await fetch(`http://localhost:3001/get-materials?pageQuery=${currentPage}&limitQuery=${10}&searchTerm=${searchTerm}`,{method:'GET'}); 
      if (response.ok) {
        const materialsData = await response.json();
        setMaterials(materialsData.data); 
        setTotal(materialsData.total)
      } else {
        console.error('Failed to fetch materials');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };
  const showDeleteConfirmation = (materialId) => {
    setMaterialToDelete(materialId);
    setShowConfirmation(true);
  };

  const confirmDelete = () => {
    handleDeleteMaterial(materialToDelete);
    setShowConfirmation(false);
  };

  const cancelDelete = () => {
    setShowConfirmation(false);
  };
  const handleEditMaterial = (materialId) => {
    // Navigate to the edit page with the materialId as a route parameter
    navigate(`/forms/material/update/${materialId}`);
  };
  useEffect(() => {
    fetchMaterials() ;
  }, [currentPage, searchTerm]); 

  return (
    <CRow>
      
      <CCol>
      <div className='text-end mb-3'>
        <input type='text' onChange={(e)=>{setSearchTerm(e.target.value)}} placeholder="Search Material Name" />
      </div>
        <CCard className="shadow">
          <CCardHeader>
            <h4 className="mb-0">Materials</h4>
          </CCardHeader>
          <CCardBody>
            <CTable responsive hover>
              <CTableHead color="white" className="text-white">
                <CTableRow>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Name</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Quantity</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Description</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {materials.map((material) => (
                  <CTableRow key={material._id}>
                    <CTableDataCell>{material.name}</CTableDataCell>
                    <CTableDataCell>{material.quantity}</CTableDataCell>
                    <CTableDataCell>{material.description}</CTableDataCell>
                    <CTableDataCell>
                      <button className="btn btn-sm btn-success mr-2 text-white" onClick={(e) => handleEditMaterial(material._id)} style={{  padding: '5px 10px' }}><FontAwesomeIcon icon={faEdit} /></button>
                    <button  className="btn btn-sm btn-danger text-white" onClick={(e)=>showDeleteConfirmation(material._id)}style={{ padding: '5px 10px', marginLeft: '10px' }}> <FontAwesomeIcon icon={faTrash} /></button>
                    {showConfirmation && materialToDelete === material._id && (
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
                       <p>Are you sure you want to delete this material?</p>
                       <button className="btn btn-sm btn-danger mr-2 text-white" onClick={confirmDelete}>Yes</button>
                       <span style={{ marginRight: '20px' }}></span> {/* Add space between buttons */}
                       <button className="btn btn-sm btn-secondary text-white" onClick={cancelDelete}>No</button>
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
          // Display only 5 page numbers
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
       <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4> {/* Left end: Dashboard */}
       <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>  {/* Right end: Powered by Novation */}
     </div>
    </CRow>
  )
  function prePage(e){
    e.preventDefault();
    if(currentPage !== 1){
      setCurrentPage(currentPage -1)
    }

  }
  function changeCPage(e,id){
    e.preventDefault();
    setCurrentPage(id)

  }
  function nextPage(e){
    e.preventDefault();
    if(currentPage !== npage){
      setCurrentPage(currentPage + 1)
    }

  }
}

export default Tables
