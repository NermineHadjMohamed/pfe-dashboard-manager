import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CRow,
} from '@coreui/react';

const FormControl = () => {
  const { orderId } = useParams(); // Get orderId from URL parameters
  const [roles, setRoles] = useState({});
  const [agents, setAgents] = useState([]);
  const [orderName, setOrderName] = useState('');
  const [products, setProducts] = useState([]);
  const [formEntries, setFormEntries] = useState([]);
  const [formError, setFormError] = useState('');
  const [selectedAgents, setSelectedAgents] = useState({});
  const [currentRoleIndex, setCurrentRoleIndex] = useState({});
  const [finished, setFinished] = useState({});
  const [confirmationMessage, setConfirmationMessage] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails(orderId);
    }
    fetchAgents(orderId); // Fetch agents when component mounts
  }, [orderId]);

  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await fetch(`http://localhost:3001/getOrder/${orderId}`);
      if (response.ok) {
        const orderData = await response.json();
        if (orderData) {
          setOrderName(orderData.companyName); // Set the order name
          fetchProductsByOrder(orderId); // Fetch products by order
        } else {
          console.error('Order data is not valid');
        }
      } else {
        console.error('Failed to fetch order details');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  const fetchProductsByOrder = async (orderId) => {
    try {
      const response = await fetch(`http://localhost:3001/getProductsByOrder/${orderId}`);
      if (response.ok) {
        const productData = await response.json();
        if (Array.isArray(productData)) {
          setProducts(productData);
          const entries = productData.map(product => ({
            productId: product.productId,
            quantity: product.quantity,
            product_name: product.product_name,
            agentIds: [],
            roleId: '',
          }));
          setFormEntries(entries);
          productData.forEach(product => fetchRoles(product.productId));
        } else {
          console.error('Expected an array but got:', productData);
        }
      } else {
        console.error('Failed to fetch products with status:', response.status);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchRoles = async (productId) => {
    try {
      const response = await fetch(`http://localhost:3001/getRolesByProduct/${productId}`);
      if (response.ok) {
        const roleData = await response.json();
        if (Array.isArray(roleData)) {
          setRoles(prevRoles => ({ ...prevRoles, [productId]: roleData }));
          setCurrentRoleIndex(prevIndex => ({ ...prevIndex, [productId]: 0 }));
          setFinished(prevFinished => ({ ...prevFinished, [productId]: false }));

          // Preload selected agents
          roleData.forEach(role => {
            if (role.agents && Array.isArray(role.agents) && role.agents.length > 0) {
              setSelectedAgents(prevSelectedAgents => ({
                ...prevSelectedAgents,
                [role.roleId]: role.agents.map(agent => agent.agentId),
              }));
            }
          });
        } else {
          console.error('Role data is not valid');
        }
      } else {
        console.error('Failed to fetch roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };

  const fetchAgents = async (roleId) => {
    console.log(roleId)
    try {
      const response = await fetch(`http://localhost:3001/getAgentsByRole/${roleId}`);
      if (response.ok) {
        const agentData = await response.json();
        if (Array.isArray(agentData)) {
          setAgents(agentData);
        } else {
          console.error('Agent data is not valid');
        }
      } else {
        console.error('Failed to fetch agents');
      }
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  const handleAgentCheckboxChange = (roleId, agentId) => {
    setSelectedAgents(prevSelectedAgents => {
      const newSelectedAgents = { ...prevSelectedAgents };

      if (newSelectedAgents[roleId]) {
        if (newSelectedAgents[roleId].includes(agentId)) {
          newSelectedAgents[roleId] = newSelectedAgents[roleId].filter(id => id !== agentId);
        } else {
          newSelectedAgents[roleId].push(agentId);
        }
      } else {
        newSelectedAgents[roleId] = [agentId];
      }

      // Ensure no other roles have the same agent selected
      for (const role in newSelectedAgents) {
        if (role !== roleId) {
          newSelectedAgents[role] = newSelectedAgents[role].filter(id => id !== agentId);
        }
      }

      return newSelectedAgents;
    });
  };

  const handleNextRole = (productId) => {
    setCurrentRoleIndex(prevIndex => {
      const newIndex = { ...prevIndex };
      if (roles[productId] && newIndex[productId] < roles[productId].length - 1) {
        newIndex[productId] += 1;
      } else {
        setFinished(prevFinished => ({ ...prevFinished, [productId]: true }));
      }
      return newIndex;
    });
  };

  const handlePrevRole = (productId) => {
    setCurrentRoleIndex(prevIndex => {
      const newIndex = { ...prevIndex };
      if (roles[productId] && newIndex[productId] > 0) {
        newIndex[productId] -= 1;
        setFinished(prevFinished => ({ ...prevFinished, [productId]: false }));
      }
      return newIndex;
    });
  };

  const validateForm = () => {
    const allRoles = Object.keys(roles).flatMap(productId => roles[productId].map(role => role.roleId));

    if (allRoles.some(roleId => !selectedAgents[roleId] || selectedAgents[roleId].length === 0)) {
      setFormError('All roles must have at least one agent.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    // Prepare the data for updating agent roles
    const newAgentRoles = formEntries.flatMap(entry => 
      roles[entry.productId]?.map(role => ({
        agentIds: selectedAgents[role.roleId],
        roleId: role.roleId,
        productId: entry.productId,
      })) || []
    );

    try {
      // Update order details
      const orderResponse = await fetch(`http://localhost:3001/updateOrder/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: orderName }),
      });

      if (orderResponse.ok) {
        // Update agent roles
        const rolesResponse = await fetch('http://localhost:3001/updateAgentRolesForProduct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newAgentRoles }),
        });

        if (rolesResponse.ok) {
          console.log('Order and agent roles updated successfully');
          clearForm();
          setConfirmationMessage('Order and agent roles updated successfully!');
          setTimeout(() => setConfirmationMessage(''), 3000);
        } else {
          console.error('Failed to update agent roles');
        }
      } else {
        console.error('Failed to update order');
      }
    } catch (error) {
      console.error('Error updating order and agent roles:', error);
    }
  };

  const clearForm = () => {
    setFormEntries([]);
    setSelectedAgents({});
    setCurrentRoleIndex({});
    setFinished({});
    setOrderName('');
  };

  const getAvailableAgentsForRole = (roleId) => {
    const selectedAgentIds = Object.values(selectedAgents).flat();
    return agents.filter(agent => !selectedAgentIds.includes(agent._id) || (selectedAgents[roleId] && selectedAgents[roleId].includes(agent._id)));
  };

  return (
    <div className="container">
      <CCard>
        <CCardHeader>
          <h5>Update Order: {orderName}</h5>
        </CCardHeader>
        <CCardBody>
          <CForm onSubmit={handleSubmit}>
            <CRow>
              {formEntries.map((entry, index) => (
                <React.Fragment key={index}>
                  <CCol xs="12" className="mb-3 d-flex justify-content-between">
                    <div className="flex-grow-1 me-2">
                      <CFormLabel htmlFor={`productSelect${index}`}>Product</CFormLabel>
                      <CFormInput
                        type="text"
                        id={`productSelect${index}`}
                        value={products.find(product => product.productId === entry.productId)?.product_name || ''}
                        readOnly
                      />
                    </div>
                    <div className="flex-grow-1 ms-2">
                      <CFormLabel htmlFor={`quantityInput${index}`}>Quantity</CFormLabel>
                      <CFormInput
                        type="number"
                        id={`quantityInput${index}`}
                        value={entry.quantity}
                        readOnly
                      />
                    </div>
                  </CCol>
                  <CCol xs="12" className="mb-3 d-flex justify-content-between">
                    {roles[entry.productId]?.length > 0 && (
                      <>
                        <div className="mb-3">
                          <h2>{roles[entry.productId][currentRoleIndex[entry.productId]]?.roleName || 'Role'}</h2>
                          <div className="flex-grow-1 me-2">
                            <label>Select Agents</label>
                            <div>
                              {getAvailableAgentsForRole(roles[entry.productId][currentRoleIndex[entry.productId]]?.roleId || '').map(agent => (
                                <div key={agent._id}>
                                  <input
                                    type="checkbox"
                                    id={`agentCheckbox${entry.productId}-${roles[entry.productId][currentRoleIndex[entry.productId]]?.roleId}-${agent._id}`}
                                    checked={selectedAgents[roles[entry.productId][currentRoleIndex[entry.productId]]?.roleId]?.includes(agent._id) || false}
                                    onChange={() => handleAgentCheckboxChange(roles[entry.productId][currentRoleIndex[entry.productId]]?.roleId, agent._id)}
                                  />
                                  <label htmlFor={`agentCheckbox${entry.productId}-${roles[entry.productId][currentRoleIndex[entry.productId]]?.roleId}-${agent._id}`}>{agent.fullName}</label>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="d-flex justify-content-between w-100">
                          <CButton type="button" onClick={() => handlePrevRole(entry.productId)} disabled={currentRoleIndex[entry.productId] === 0}>Previous</CButton>
                          {currentRoleIndex[entry.productId] < (roles[entry.productId]?.length || 0) - 1 ? (
                            <CButton type="button" onClick={() => handleNextRole(entry.productId)}>Next</CButton>
                          ) : (
                            <h2>Finished</h2>
                          )}
                        </div>
                      </>
                    )}
                  </CCol>
                </React.Fragment>
              ))}
              {formError && <div className="alert alert-danger">{formError}</div>}
              <div className="mb-3 col-lg-12 text-center">
                <CButton type="submit" color="primary">Update</CButton>
              </div>
              {confirmationMessage && (
                <div className="text-center text-success">
                  <p>{confirmationMessage}</p>
                </div>
              )}
            </CRow>
          </CForm>
        </CCardBody>
      </CCard>
    </div>
  );
};

export default FormControl;
