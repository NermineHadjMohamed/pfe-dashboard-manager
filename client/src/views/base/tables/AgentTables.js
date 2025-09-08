import React, { useEffect, useState } from 'react';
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
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
} from '@coreui/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faEye } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';

const Tables = () => {
  const navigate = useNavigate();
  const [agents, setAgent] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [roles, setRoles] = useState([]);
  const recordsPerPage = "10";
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const npage = Math.ceil(total / 10);
  const numbers = [...Array(npage + 1).keys()].slice(1);

  const handleDeleteAgent = async (agentId) => {
    try {
      const response = await fetch(`http://localhost:3001/deleteAgent/${agentId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setAgent(prevAgents => prevAgents.filter(agent => agent._id !== agentId));
        console.log('User deleted successfully');
      } else {
        console.error('Failed to delete agent');
      }
    } catch (error) {
      console.error('Error deleting agent:', error);
    }
  };

  const fetchAgents = async (e) => {
    try {
      const response = await fetch(`http://localhost:3001/get-agents?pageQuery=${currentPage}&limitQuery=${10}&searchTerm=${searchTerm}`, { method: 'GET' });
      if (response.ok) {
        const agentsData = await response.json();
        setAgent(agentsData.data);
        setTotal(agentsData.total);
      } else {
        console.error('Failed to fetch agents');
      }
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  const showDeleteConfirmation = (agentId) => {
    setAgentToDelete(agentId);
    setShowConfirmation(true);
  };

  const confirmDelete = () => {
    handleDeleteAgent(agentToDelete);
    setShowConfirmation(false);
  };

  const cancelDelete = () => {
    setShowConfirmation(false);
  };

  const handleEditAgent = (agentId) => {
    navigate(`/pages/agent/update/${agentId}`);
  };

  const viewRoles = async (agentId) => {
    try {
      const response = await fetch(`http://localhost:3001/getAgentRoles/${agentId}`, { method: 'GET' });
      if (response.ok) {
        const rolesData = await response.json();
        setRoles(rolesData);
        setSelectedAgent(agentId);
      } else {
        console.error('Failed to fetch agent roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, [currentPage, searchTerm]);

  return (
    <CRow>
      <CCol>
        <div className='text-end mb-3'>
          <input
            type='text'
             className='form-control'
            onChange={(e) => { setSearchTerm(e.target.value) }}
            placeholder="Search Agent Name"
          />
        </div>
        <CCard className="shadow">
          <CCardHeader>
            <h4 className="mb-0">Agents</h4>
          </CCardHeader>
          <CCardBody>
            <CTable responsive hover>
              <CTableHead color="white" className="text-white">
                <CTableRow>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>FullName</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Email</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Password</CTableHeaderCell>
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Roles</CTableHeaderCell> {/* New Column */}
                  <CTableHeaderCell scope="col" style={{ color: '#6c757d' }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {agents.map((agent) => (
                  <CTableRow key={agent._id}>
                    <CTableDataCell>{agent.fullName}</CTableDataCell>
                    <CTableDataCell>{agent.email}</CTableDataCell>
                    <CTableDataCell>{agent.password}</CTableDataCell>
                    <CTableDataCell>
                      <button
                        className="btn btn-sm btn-info mr-2 text-white"
                        onClick={() => viewRoles(agent._id)}
                        style={{ padding: '5px 10px' }}
                      >
                        <FontAwesomeIcon icon={faEye} />
                      </button>
                    </CTableDataCell>
                    <CTableDataCell>
                      <button
                        className="btn btn-sm btn-success mr-2 text-white"
                        onClick={() => handleEditAgent(agent._id)}
                        style={{ padding: '5px 10px' }}
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      <button
                        className="btn btn-sm btn-danger text-white"
                        onClick={() => showDeleteConfirmation(agent._id)}
                        style={{ padding: '5px 10px', marginLeft: '10px' }}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                      {showConfirmation && agentToDelete === agent._id && (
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
                          <p>Are you sure you want to delete this agent?</p>
                          <button
                            className="btn btn-sm btn-danger mr-2 text-white"
                            onClick={confirmDelete}
                          >
                            Yes
                          </button>
                          <span style={{ marginRight: '20px' }}></span> {/* Add space between buttons */}
                          <button
                            className="btn btn-sm btn-secondary text-white"
                            onClick={cancelDelete}
                          >
                            No
                          </button>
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
                  <button
                    className='page-link'
                    onClick={prePage}
                    disabled={currentPage === 1}
                  >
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
                  <button
                    className='page-link'
                    onClick={nextPage}
                    disabled={currentPage === Math.ceil(total / 10)}
                  >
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

      {/* Modal to view roles */}
      <CModal
        visible={selectedAgent !== null}
        onClose={() => setSelectedAgent(null)}
      >
        <CModalHeader>
          <CModalTitle>Roles for Agent</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {roles.length > 0 ? (
            <ul>
              {roles.map(role => (
                <li key={role._id}>{role.role_name || role.name}</li> // Adjust based on your role object
              ))}
            </ul>
          ) : (
            <p>No roles assigned.</p>
          )}
        </CModalBody>
      </CModal>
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
};

export default Tables;
