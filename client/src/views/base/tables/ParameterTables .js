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




  

const Tables = () => {
  const navigate = useNavigate();
  const [parameters, setParameters] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [parameterToDelete, setParameterToDelete] = useState(null);
  const [currentPage,setCurrentPage]=useState(1);
  const [searchTerm, setSearchTerm] = useState('')
  const [total, setTotal] = useState(0)
  const recordsPerPage="10";
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const npage = Math.ceil(total / 10)
  const numbers = [...Array(npage + 1).keys()].slice(1)
  
   // Function to fetch materials data from the backend
  
   const fetchParameters = async (e) => {
    try {
      const response = await fetch(`http://localhost:3001/get-parameters?pageQuery=${currentPage}&limitQuery=${10}&searchTerm=${searchTerm}`,{method:'GET'}); 
      if (response.ok) {
        const parametersData = await response.json();
        setParameters(parametersData.data); 
        setTotal(parametersData.total)
      } else {
        console.error('Failed to fetch parametrs');
      }
    } catch (error) {
      console.error('Error fetching parametrs:', error);
    }
  };

  
  const handleEditParameter = (parameterId) => {
    // Navigate to the edit page with the materialId as a route parameter
    navigate(`/pages/parameter/update/${parameterId}`);
  };
  useEffect(() => {
   

    // Call the fetchMaterials function when the component mounts
    fetchParameters();
  }, [currentPage, searchTerm]);  

  return (
    <CRow>
      <CCol>
      <div className='text-end mb-3'>
        <input type='text'  className='form-control' onChange={(e)=>{setSearchTerm(e.target.value)}} placeholder="Search Parameter Name" />
      </div>
        <CCard className="shadow">
          <CCardHeader>
            <h4 className="mb-0">Parameter Inventory</h4>
          </CCardHeader>
          <CCardBody>
            <CTable responsive hover>
              <CTableHead color="white" className="text-white">
                <CTableRow>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Parameter Name</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Parameter Value</CTableHeaderCell>
                  
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {parameters.map((parameter) => (
                  <CTableRow key={parameter._id}>
                    <CTableDataCell>{parameter.parameter_name}</CTableDataCell>
                    <CTableDataCell>{parameter.parameter_value}</CTableDataCell>
                  
                   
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
