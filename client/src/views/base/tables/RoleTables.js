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
  const [roles, setRoles] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [roleToDelete, setroleToDelete] = useState(null);
  const [currentPage,setCurrentPage]=useState(1);
  const [searchTerm, setSearchTerm] = useState('')
  const [total, setTotal] = useState(0)
  const recordsPerPage="10";
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  // Math.ceil(12.7) = 13 
  const npage = Math.ceil(total / 10) // total / limit ### 127 / 10
  const numbers = [...Array(npage + 1).keys()].slice(1)
  
   // Function to fetch materials data from the backend
   const handleDeleteRole = async (roleId) => {
    try {
      const response = await fetch(`http://localhost:3001/deleteRole/${roleId}`, {

        method: 'DELETE'
      });

      if (response.ok) {
        setRoles(prevRoles => prevRoles.filter(role => role._id !== roleId));
        console.log('role deleted successfully');
      } else {
        console.error('Failed to delete role');
      }
    } catch (error) {
      console.error('Error deleting role:', error);
    }
  };
  
  const fetchRoles = async (e) => {
    try {
      const response = await fetch(`http://localhost:3001/get-allroles?pageQuery=${currentPage}&limitQuery=${10}&searchTerm=${searchTerm}`,{method:'GET'}); 
      if (response.ok) {
        const rolesData = await response.json();
        setRoles(rolesData.data); 
        setTotal(rolesData.total)
      } else {
        console.error('Failed to fetch roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };
  const showDeleteConfirmation = (roleId) => {
    setroleToDelete(roleId);
    setShowConfirmation(true);
  };

  const confirmDelete = () => {
    handleDeleteRole(roleToDelete);
    setShowConfirmation(false);
  };

  const cancelDelete = () => {
    setShowConfirmation(false);
  };
  const handleEditRole = (roleId) => {
    // Navigate to the edit page with the materialId as a route parameter
    navigate(`/pages/role/update/${roleId}`);
  };
  useEffect(() => {
    fetchRoles() ;
  }, [currentPage, searchTerm]); 

  return (
    <CRow>
      
      <CCol>
      <div className='text-end mb-3'>
        <input type='text'  className='form-control' onChange={(e)=>{setSearchTerm(e.target.value)}} placeholder="Search Material Name" />
      </div>
        <CCard className="shadow">
          <CCardHeader>
            <h4 className="mb-0">Roles</h4>
          </CCardHeader>
          <CCardBody>
            <CTable responsive hover>
              <CTableHead color="white" className="text-white">
                <CTableRow>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Role Name</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Description</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {roles.map((role) => (
                  <CTableRow key={role._id}>
                    <CTableDataCell>{role.role_name}</CTableDataCell>
                    <CTableDataCell>{role.description}</CTableDataCell>
                    <CTableDataCell>
                      <button className="btn btn-sm btn-success mr-2 text-white" onClick={(e) => handleEditRole(role._id)} style={{  padding: '5px 10px' }}><FontAwesomeIcon icon={faEdit} /></button>
                    <button  className="btn btn-sm btn-danger text-white" onClick={(e)=>showDeleteConfirmation(role._id)}style={{ padding: '5px 10px', marginLeft: '10px' }}> <FontAwesomeIcon icon={faTrash} /></button>
                    {showConfirmation && roleToDelete === role._id && (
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
                       <p>Are you sure you want to delete this role?</p>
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
