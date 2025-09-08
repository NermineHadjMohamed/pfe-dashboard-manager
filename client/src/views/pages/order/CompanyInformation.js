import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CCard, CCardBody, CCardHeader, CSpinner } from '@coreui/react';

const CompanyDetails = () => {
  const { orderId } = useParams();
  const [companyInfo, setCompanyInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCompanyInformation();
  }, [orderId]);

  const fetchCompanyInformation = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/getClientByOrderId/${orderId}`
      );
      if (response.ok) {
        const companyData = await response.json();
        console.log('Fetched company data:', companyData);
        if (companyData) {
          setCompanyInfo(companyData);
        } else {
          setError('No company information found for this order.');
        }
        setLoading(false);
      } else {
        throw new Error('Failed to fetch company information');
      }
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <CSpinner color="primary" /> {/* A modern spinner for loading */}
        <p>Loading company information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger text-center my-5">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <CCard>
        <CCardHeader>
          <h2 className="text-center">Company Information</h2>
        </CCardHeader>
        <CCardBody>
          {companyInfo ? (
            <div className="row">
              <div className="col-md-6">
                <p>
                  <strong>Company Name:</strong>{' '}
                  <span className="text-info">
                    {companyInfo.companyName || 'N/A'}
                  </span>
                </p>
                <p>
                  <strong>Email:</strong>{' '}
                  <span className="text-info">
                    {companyInfo.email || 'N/A'}
                  </span>
                </p>
              </div>
              <div className="col-md-6">
                <p>
                  <strong>Phone Number:</strong>{' '}
                  <span className="text-info">
                    {companyInfo.phoneNumber || 'N/A'}
                  </span>
                </p>
                <p>
                  <strong>Postal Address:</strong>{' '}
                  <span className="text-info">
                    {companyInfo.postalAddress || 'N/A'}
                  </span>
                </p>
              </div>
              <div className="col-12 mt-3 text-center">
                <p>
                  <strong>Order ID:</strong> {orderId}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-center">No company information available for this order.</p>
          )}
        </CCardBody>
      </CCard>
      <div className="text-center mt-4">
        <button
          onClick={() => window.history.back()}
          className="btn btn-secondary"
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default CompanyDetails;
