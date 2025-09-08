import React, { useState, useEffect } from 'react';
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
  const [roles, setRoles] = useState({});
  const [userNames, setUserNames] = useState({});
  const [agents, setAgents] = useState({});
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [orderId, setOrderId] = useState('');
  const [formEntries, setFormEntries] = useState([]);
  const [formError, setFormError] = useState('');
  const [selectedAgents, setSelectedAgents] = useState({});
  const [currentRoleIndex, setCurrentRoleIndex] = useState({});
  const [finished, setFinished] = useState({});
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [orderExpectedFinishDate, setOrderExpectedFinishDate] = useState('');
  const [productExpectedFinishDates, setProductExpectedFinishDates] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [nfcTags, setNfcTags] = useState([]);
  const [selectedNfcTags, setSelectedNfcTags] = useState([]);
  const [nfcTagIds, setSelectedNfcTagIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const recordsPerPage = "10";
  const limit = 10; // Example definition
 

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const npage = Math.ceil(total / 10);
  const numbers = [...Array(npage + 1).keys()].slice(1);


  const fetchNfcTags = async () => {
    try {
        const response = await fetch('http://localhost:3001/getAvailableNfcTags');
        if (response.ok) {
            const tagsData = await response.json();
            setNfcTags(tagsData);
        } else {
            console.error('Failed to fetch NFC tags');
        }
    } catch (error) {
        console.error('Error fetching NFC tags:', error);
    }
};

  const fetchAgentsByRole = async (roleId) => {
    if (!roleId) {
      console.error('Invalid roleId:', roleId);
      return;
    }
    try {
      const response = await fetch(`http://localhost:3001/getAgentsByRole/${roleId}`);
      if (response.ok) {
        const agentsData = await response.json();
        setAgents(prevAgents => ({ ...prevAgents, [roleId]: agentsData }));
      } else {
        console.error('Failed to fetch agents for role ID:', roleId);
      }
    } catch (error) {
      console.error('Error fetching agents by role:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch('http://localhost:3001/getAcceptedOrders');
      if (response.ok) {
        const ordersData = await response.json();
        if (Array.isArray(ordersData)) {
          setOrders(ordersData);
          await fetchAllUserNames(ordersData);
        } else {
          console.error('Orders data is not an array:', ordersData);
        }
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
          userNamesData[order._id] = `${userData.companyName}`;
        } else {
          console.error('Failed to fetch client name for order ID:', order._id);
        }
      }));
      setUserNames(userNamesData);
    } catch (error) {
      console.error('Error fetching client names:', error);
    }
  };

  const fetchRoles = async (productId) => {
    const body = { product_id: productId };
    try {
      const response = await fetch('http://localhost:3001/getRoles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (response.ok) {
        const roleData = await response.json();
        setRoles(prevRoles => ({ ...prevRoles, [productId]: roleData }));
        setCurrentRoleIndex(prevIndex => ({ ...prevIndex, [productId]: 0 }));
        setFinished(prevFinished => ({ ...prevFinished, [productId]: false }));
        
        roleData.forEach(role => {
          if (role.roleId) {
            fetchAgentsByRole(role.roleId); // Fetch agents for each valid role
          } else {
            console.error('Invalid roleId in role data:', role);
          }
        });
      } else {
        console.error('Failed to fetch roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };

  const fetchProducts = async (orderId, currentPage, limit, searchTerm) => {
    const data = { order_id: orderId };
    
    try {
      const response = await fetch(`http://localhost:3001/getProducts?pageQuery=${currentPage}&limitQuery=${limit}&searchTerm=${searchTerm}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
  
      if (response.ok) {
        const productData = await response.json();
        if (Array.isArray(productData.data)) {
          setProducts(productData.data); // Set the products array
          const entries = productData.data.map(product => ({
            productId: product._id,
            quantity: product.quantity,
            product_name: product.product_name,
            agentIds: [],
            roleId: '',
          }));
          setFormEntries(entries);
          productData.data.forEach(product => fetchRoles(product._id)); // Fetch roles for each product
          setTotal(productData.total); // Set the total number of products for pagination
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
  

  useEffect(() => {
    fetchOrders();
    fetchNfcTags();
  }, []);

  useEffect(() => {
    if (orderId) {
      fetchProducts(orderId, currentPage, limit, searchTerm);
    }
  }, [orderId, currentPage, searchTerm]);

  useEffect(() => {
    if (orderId && orders.length > 0) {
      const selectedOrder = orders.find(order => order._id === orderId);
      if (selectedOrder) {
        setProducts(selectedOrder.products);
        setFormEntries(selectedOrder.products.map(product => ({
          productId: product.product,
          quantity: product.quantity,
          agentIds: [],
          roleId: '',
        })));
      }
    }
  }, [orderId, orders]);

  useEffect(() => {
    // Filter orders based on search query
    const filtered = orders.filter(order => 
      userNames[order._id]?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredOrders(filtered);
  }, [searchQuery, orders, userNames]);

  const handleAgentCheckboxChange = (productId, roleId, agentId) => {
    setSelectedAgents(prevSelectedAgents => {
      const newSelectedAgents = { ...prevSelectedAgents };
  
      // If the agent is currently checked in the selected role
      const isChecked = (newSelectedAgents[productId]?.[roleId] || []).includes(agentId);
  
      // Clear the agent from all roles in all products if checking
      if (!isChecked) {
        Object.keys(newSelectedAgents).forEach(pId => {
          Object.keys(newSelectedAgents[pId]).forEach(rId => {
            // Remove the agent from all roles in all products
            newSelectedAgents[pId][rId] = newSelectedAgents[pId][rId].filter(id => id !== agentId);
          });
        });
      }
  
      // Ensure the current product and role exist in the newSelectedAgents
      if (!newSelectedAgents[productId]) {
        newSelectedAgents[productId] = {};
      }
      if (!newSelectedAgents[productId][roleId]) {
        newSelectedAgents[productId][roleId] = [];
      }
  
      // If the agent is not checked, add them; otherwise, remove them
      if (isChecked) {
        newSelectedAgents[productId][roleId] = newSelectedAgents[productId][roleId].filter(id => id !== agentId);
      } else {
        newSelectedAgents[productId][roleId].push(agentId);
      }
  
      return newSelectedAgents;
    });
  
    // Manage the agents state
    setAgents(prevAgents => {
      const newAgents = { ...prevAgents };
  
      // Ensure the agent is removed from all other roles in all products if they are checked
      Object.keys(newAgents).forEach(role => {
        // Filter out the agent from all roles
        newAgents[role] = newAgents[role].filter(agent => agent._id !== agentId);
      });
  
      return newAgents;
    });
  };
  
  


  const handleNextRole = (productId) => {
    setCurrentRoleIndex(prevIndex => {
      const newIndex = { ...prevIndex };
      if (newIndex[productId] < roles[productId].length - 1) {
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
      if (newIndex[productId] > 0) {
        newIndex[productId] -= 1;
        setFinished(prevFinished => ({ ...prevFinished, [productId]: false }));
      }
      return newIndex;
    });
  };

  const validateForm = () => {
    // Loop through all the form entries (products)
    for (const entry of formEntries) {
      const { productId, quantity, expectedFinishDate } = entry;
  
      // Validate NFC tags: Check if the number of selected NFC tags matches the product quantity
      if (!entry.selectedNfcTagIds || entry.selectedNfcTagIds.length < quantity) {
        setFormError(`Product ${entry.product_name} requires ${quantity} NFC tags, but only ${entry.selectedNfcTagIds ? entry.selectedNfcTagIds.length : 0} selected.`);
        return false;
      }
  
      // Validate roles: Check if all roles have at least one agent assigned
      if (roles[productId]) {
        for (const role of roles[productId]) {
          const roleId = role.roleId;
          if (!selectedAgents[productId] || !selectedAgents[productId][roleId] || selectedAgents[productId][roleId].length === 0) {
            setFormError('All roles must have at least one agent.');
            return false;
          }
        }
      }
  
      // Validate product expectedFinishDate: Check if the expected finish date is present and valid
      /*if (!expectedFinishDate) {
        setFormError(`Product ${entry.product_name} must have a valid expected finish date.`);
        return false;
      }
  
      // Optional: Validate if the product's expectedFinishDate is earlier than or equal to the overall order expectedFinishDate
      const orderExpectedFinishDate = formEntries.length > 0 ? formEntries[0].expectedFinishDate : null; // Assuming the first entry's date represents the overall order date
      
      // Validate overall order expectedFinishDate: Check if it's provided
      if (!orderExpectedFinishDate) {
        setFormError('The overall order must have a valid expected finish date.');
        return false;
      }
  
      // Validate if the product's expectedFinishDate is earlier than or equal to the overall order expectedFinishDate
      if (new Date(expectedFinishDate) > new Date(orderExpectedFinishDate)) {
        setFormError(`Product ${entry.product_name} cannot have an expected finish date later than the overall order's expected finish date.`);
        return false;
      }*/
    }
  
    // If everything is valid, clear the form error
    setFormError('');
    return true;
  };
  
  
  

  const createAgentRole = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
  
    const orderData = {
      orderId: orderId,
      expectedFinishDate: orderExpectedFinishDate,
      products: formEntries.map(entry => ({
        productId: entry.productId,
        quantity: entry.quantity,
        expectedFinishDate: productExpectedFinishDates[entry.productId] || '',
        selectedNfcTags: entry.selectedNfcTagIds || [], // These should now contain _id values
        roles: roles[entry.productId].map(role => ({
          roleId: role.roleId,
          agents: selectedAgents[entry.productId]?.[role.roleId] || []
        }))
      }))
    };
    
    // Log the orderData for verification
    console.log("Order Data:", JSON.stringify(orderData, null, 2));
    
    
  
    try {
      const response = await fetch('http://localhost:3001/createOrderProduction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      if (response.ok) {
        console.log('Order productions created successfully');
        await updateOrderStatus(orderId);
        if (nfcTagIds.length > 0) {
          // Call to update NFC tag status
          await updateNfcTagStatus(nfcTagIds);
        }
  
        clearForm();
        setConfirmationMessage('Form submitted successfully!');
        setTimeout(() => setConfirmationMessage(''), 3000);
        setOrders(prevOrders => prevOrders.filter(order => order._id !== orderId));
      } else {
        console.error('Failed to submit order productions');
      }
    } catch (error) {
      console.error('Error submitting order productions:', error);
    }
  };

  const updateOrderStatus = async (orderId) => {
    try {
      console.log(`Updating order status for orderId: ${orderId}`);
      const response = await fetch(`http://localhost:3001/setOrderPending/${orderId}`, {
        method: 'PUT',
      });
      if (response.ok) {
        console.log('Order status updated to productionPending');
      } else {
        console.error('Failed to update order status, response status:', response.status);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };
  const updateNfcTagStatus = async (nfcTagIds) => {
    try {
      console.log(`Updating NFC tag status for tag IDs: ${nfcTagIds}`);
      const response = await fetch('http://localhost:3001/setNfcTagsActive', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nfcTagIds }),  // Send the array of NFC tag IDs in the request body
      });
  
      if (response.ok) {
        console.log('NFC tags status updated to active');
      } else {
        console.error('Failed to update NFC tag status, response status:', response.status);
      }
    } catch (error) {
      console.error('Error updating NFC tag status:', error);
    }
  };
  
  
  

  const clearForm = () => {
    setSelectedAgents({});
    setCurrentRoleIndex({});
    setFinished({});
    setOrderId('');
    setProducts([]);
    setFormEntries([]);
    setSearchQuery(''); // Clear search query
    setFilteredOrders([]); // Clear filtered orders
    setOrderExpectedFinishDate('');
    setProductExpectedFinishDates({});
  };

  const handleSelectOrder = (order) => {
    setOrderId(order._id);
    setSearchQuery(''); // Clear search query
    setFilteredOrders([]); // Clear filtered orders
  };
  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    // Filter orders based on the client name
    const filtered = orders.filter(order => {
      const clientName = userNames[order._id] || '';
      return clientName.toLowerCase().includes(query.toLowerCase());
    });

    setFilteredOrders(filtered); // Update the filtered orders state
  };

  const handleNfcTagChange = (e, productIndex) => {
    const selectedTagId = e.target.value; // This is the tag_id selected
  
    if (!selectedTagId) return; // Ensure the tag selection is valid
  
    setFormEntries(prevEntries => {
      const newEntries = [...prevEntries];
      const currentProduct = newEntries[productIndex];
  
      // Initialize selectedNfcTagIds if it doesn't exist
      if (!currentProduct.selectedNfcTagIds) {
        currentProduct.selectedNfcTagIds = [];
      }
  
      // Check if the number of selected tags is less than the product's quantity
      if (currentProduct.selectedNfcTagIds.length < currentProduct.quantity) {
        // Check for duplicates
        if (!currentProduct.selectedNfcTagIds.includes(selectedTagId)) {
          // Find the NFC tag object by tag_id
          const selectedNfcTag = nfcTags.find(tag => tag.tag_id === selectedTagId);
          if (selectedNfcTag) {
            // Add the selected tag _id to the current product's selected tags
            currentProduct.selectedNfcTagIds.push(selectedNfcTag.tag_id); // Store the _id
          }
        } else {
          console.log('This NFC tag is already selected for this product.');
        }
      } else {
        console.log('Maximum NFC tags selected for this product.');
        return newEntries; // If limit is reached, prevent further additions
      }
  
      return newEntries;
    });
  
    // Add the selected tag _id to the global selected tags
    setSelectedNfcTags(prevTags => {
      const selectedNfcTag = nfcTags.find(tag => tag.tag_id === selectedTagId);
      if (selectedNfcTag && !prevTags.includes(selectedNfcTag.tag_id)) {
        return [...prevTags, selectedNfcTag.tag_id];
      }
      return prevTags; // If already exists, return the previous state
    });
  
    // Remove the selected tag from available nfcTags
    setNfcTags(prevTags => prevTags.filter(tag => tag.tag_id !== selectedTagId));
  };
  
  
  
  
  const handleTagRemoval = (tagId, productIndex) => {
    setFormEntries(prevEntries => {
      const newEntries = [...prevEntries];
    
      // Remove the tag from the current product's selected tags
      newEntries[productIndex].selectedNfcTagIds = newEntries[productIndex].selectedNfcTagIds.filter(tag => tag !== tagId);
    
      return newEntries;
    });
    
    // Remove the tag from the global selected tags
    setSelectedNfcTags(prevTags => prevTags.filter(tag => tag !== tagId));
    
    // Add the removed tag back to available nfcTags
    setNfcTags(prevTags => [...prevTags, { tag_id: tagId }]);
  };
  
   

  return (
    <div>
      
      <CCard>
        <CCardHeader>
          <h4>Add Order Production</h4>
        </CCardHeader>
        <CCardBody>
          <CForm onSubmit={createAgentRole}>
            <CRow>
              <CCol xs="12" className="mb-3">
                <CFormLabel htmlFor="searchOrder">Search Order</CFormLabel>
                <CFormInput
                type="text"
                id="searchOrder"
                placeholder="Search by Company Name"
                value={searchQuery}
                onChange={handleSearch} // Update search on input change
              />
      
      {/* Display filtered orders only if searchQuery is not empty */}
      {searchQuery && filteredOrders.length > 0 && (
        <ul className="list-group mt-2">
          {filteredOrders.map(order => (
            <li
              key={order._id}
              className="list-group-item list-group-item-action"
              onClick={() => handleSelectOrder(order)} // Handle selection
            >
              {userNames[order._id]} {/* Display client name */}
            </li>
          ))}
        </ul>
      )}
                
                
              </CCol>
              <CCol xs="12" className="mb-3">
                <CFormLabel htmlFor="orderSelect">Order</CFormLabel>
                <select
                  id="orderSelect"
                  className="form-select"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                >
                  <option value="">Select an order</option>
                  {orders.map(order => (
                    <option key={order._id} value={order._id}>
                      {userNames[order._id]}
                    </option>
                  ))}
                </select>
              </CCol>
              <CCol xs={12} sm={4}>
                <CFormLabel>Order Expected Finish Date</CFormLabel>
                <CFormInput
                  type="date"
                  value={orderExpectedFinishDate}
                  onChange={(e) => setOrderExpectedFinishDate(e.target.value)}
                />
              </CCol>
              {formEntries.map((entry, index) => (
                <CCol xs="12" key={index} className="mb-3">
                  <h6>Product: {entry.product_name}</h6>
                  <p>Quantity: {entry.quantity}</p>
                  <CCol xs={12} sm={4}>
                    <CFormLabel>Product Expected Finish Date</CFormLabel>
                    <CFormInput
                      type="date"
                      value={productExpectedFinishDates[entry.productId] || ''}
                      onChange={(e) =>
                        setProductExpectedFinishDates(prevDates => ({
                          ...prevDates,
                          [entry.productId]: e.target.value
                        }))
                      }
                    />
                  </CCol>
                  {/* Select NFC Tag */}
{/* Select NFC Tag */}
<CCol xs={12}>
  <CFormLabel>Select NFC Tags</CFormLabel>
  <select
    onChange={(e) => handleNfcTagChange(e, index)}
    value=""
    disabled={entry.selectedNfcTagIds && entry.selectedNfcTagIds.length >= entry.quantity} // Disable if limit reached
  >
    <option value="">Select an NFC tag</option>
    {nfcTags
      .filter(tag => !selectedNfcTags.includes(tag.tag_id)) // Exclude globally selected tags
      .map(tag => (
        <option key={tag.tag_id} value={tag.tag_id}> {/* Changed from tag._id to tag.tag_id */}
          {tag.tag_id}
        </option>
      ))}
  </select>
  {entry.selectedNfcTagIds && entry.selectedNfcTagIds.length >= entry.quantity && (
    <p className="text-warning">Maximum number of NFC tags selected for this product.</p>
  )}
</CCol>



                  {/* Display selected NFC tags for this product */}
    {entry.selectedNfcTagIds && entry.selectedNfcTagIds.map(tag => (
      <div key={tag} className="mt-2">
        <span className="badge bg-primary me-2">
          {tag}
          <button
            type="button"
            className="btn-close ms-1"
            aria-label="Close"
            onClick={() => handleTagRemoval(tag, index)} // Remove tag
          ></button>
        </span>
      </div>
    ))}

                  
                  
                  {roles[entry.productId] && (
                    <div>
                      <h6>Roles</h6>
                      {roles[entry.productId].map((role, roleIndex) => (
                        <div key={roleIndex} className={`role-section ${currentRoleIndex[entry.productId] === roleIndex ? '' : 'd-none'}`}>
                          <h6>Role: {role.roleName}</h6>
                          {agents[role.roleId]?.map(agent => (
                            <div key={agent._id} className="form-check">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                value={agent._id}
                                id={`agentCheck${role.roleId}${agent._id}`}
                                checked={(selectedAgents[entry.productId]?.[role.roleId] || []).includes(agent._id)}
                                onChange={() => handleAgentCheckboxChange(entry.productId, role.roleId, agent._id)}
                              />
                              <label className="form-check-label" htmlFor={`agentCheck${role.roleId}${agent._id}`}>
                                {agent.fullName}
                              </label>
                            </div>
                          ))}
                          <div className="d-flex justify-content-between mt-3">
                            <CButton
                              color="primary"
                              disabled={currentRoleIndex[entry.productId] === 0}
                              onClick={() => handlePrevRole(entry.productId)}
                            >
                              Previous
                            </CButton>
                            <CButton
                              color="primary"
                              disabled={finished[entry.productId]}
                              onClick={() => handleNextRole(entry.productId)}
                            >
                              Next
                            </CButton>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CCol>
              ))}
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
            </CRow>
            {formError && <p className="text-danger">{formError}</p>}
            <CButton type="submit" color="primary">
              Submit
            </CButton>
            {confirmationMessage && <p className="text-success">{confirmationMessage}</p>}
          </CForm>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
            <h4 className="mb-0" style={{ fontSize: '16px', color: '#8c8c8c' }}>Dashboard</h4> {/* Left end: Dashboard */}
            <span style={{ fontSize: '16px', color: '#8c8c8c' }}>Powered By <span style={{ color: '#616161' }}>Novation City</span></span>  {/* Right end: Powered by Novation */}
          </div>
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

export default FormControl; 