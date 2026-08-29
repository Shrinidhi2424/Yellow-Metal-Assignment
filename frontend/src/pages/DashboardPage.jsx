import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchLeads } from '../api/apiClient';
import { formatINR, formatGrams } from '../utils/calculations';

/**
 * DashboardPage Component
 * Partner & Admin Summary View:
 * Displays all submitted gold loan applications with calculated amounts and masked mobile numbers.
 */
const DashboardPage = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadLeads = () => {
    setLoading(true);
    setError(null);

    fetchLeads()
      .then((res) => {
        if (res && res.data) {
          setLeads(res.data);
        } else {
          setLeads([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch submitted leads from database');
        setLoading(false);
      });
  };

  useEffect(() => {
    loadLeads();
  }, []);

  // Filter leads based on user search term (matches Name, Application ID, or Scheme)
  const filteredLeads = leads.filter((lead) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase().trim();
    return (
      (lead.customerName && lead.customerName.toLowerCase().includes(query)) ||
      (lead.applicationId && lead.applicationId.toLowerCase().includes(query)) ||
      (lead.selectedPlanName && lead.selectedPlanName.toLowerCase().includes(query)) ||
      (lead.maskedMobile && lead.maskedMobile.includes(query))
    );
  });

  // Calculate summary portfolio metrics
  const totalLeadsCount = leads.length;
  const totalLoanValueINR = leads.reduce((acc, l) => acc + (l.maxEligibleLoanINR || 0), 0);
  const totalPureGoldGrams = leads.reduce((acc, l) => acc + (l.pureGoldWeightGrams || 0), 0);

  return (
    <div className="dashboard-page">
      {/* Dashboard Page Header */}
      <div className="dashboard-header-wrap">
        <div>
          <span className="badge badge-gold" style={{ marginBottom: '0.45rem' }}>
            Portfolio Intake Overview
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>
            Partner & Admin <span className="text-gradient-gold">Summary Dashboard</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Review all submitted borrower applications, assayed collateral metrics, and approved loan valuations.
          </p>
        </div>

        <Link to="/" className="btn-primary btn-gold">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>New Loan Application</span>
        </Link>
      </div>

      {/* Top Level Metric Summary Cards */}
      <div className="dashboard-stats-grid">
        {/* Total Applications */}
        <div className="stat-card">
          <div className="stat-icon-wrap stat-icon-gold">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Applications</span>
            <span className="stat-value">{totalLeadsCount}</span>
          </div>
        </div>

        {/* Total Loan Value Evaluated */}
        <div className="stat-card">
          <div className="stat-icon-wrap stat-icon-green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Evaluated Loan Value</span>
            <span className="stat-value text-gold">{formatINR(totalLoanValueINR)}</span>
          </div>
        </div>

        {/* Total Pure Gold Collateral */}
        <div className="stat-card">
          <div className="stat-icon-wrap stat-icon-blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9"></circle>
              <path d="M12 3v18"></path>
              <path d="M12 12h9"></path>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Pure Gold Collateral</span>
            <span className="stat-value">{formatGrams(totalPureGoldGrams, 2)}</span>
          </div>
        </div>
      </div>

      {/* Toolbar: Search and Refresh */}
      <div className="dashboard-toolbar">
        <div className="search-input-wrap">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search by customer name, App ID, or scheme..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className="btn-refresh"
            onClick={loadLeads}
            disabled={loading}
            title="Refresh leads list from server"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }}>
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
            <span>{loading ? 'Refreshing...' : 'Refresh List'}</span>
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="table-card">
        {/* Loading State */}
        {loading && (
          <div className="table-loading-state">
            <div className="spinner"></div>
            <p style={{ color: 'var(--text-secondary)' }}>Loading submitted leads from Yellow Metal database...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="table-error-state">
            <div className="alert-banner alert-error" style={{ maxWidth: '500px', marginBottom: 0 }}>
              <div className="alert-content">
                <div className="alert-title">Failed to Load Leads</div>
                <div className="alert-message">{error}</div>
              </div>
            </div>
            <button type="button" className="btn-secondary" onClick={loadLeads}>
              Retry Connection
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && leads.length === 0 && (
          <div className="table-empty-state">
            <div className="empty-icon-wrap">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
            </div>
            <h3 className="empty-title">No Applications Submitted Yet</h3>
            <p className="empty-desc">
              Applications submitted through the partner loan portal will be listed here with evaluated offers and masked mobile numbers.
            </p>
            <Link to="/" className="btn-primary btn-gold" style={{ marginTop: '0.5rem' }}>
              Create First Loan Application →
            </Link>
          </div>
        )}

        {/* No Search Results State */}
        {!loading && !error && leads.length > 0 && filteredLeads.length === 0 && (
          <div className="table-empty-state">
            <h3 className="empty-title">No Matching Records Found</h3>
            <p className="empty-desc">No applications match your filter query "{searchQuery}".</p>
            <button type="button" className="btn-secondary" onClick={() => setSearchQuery('')}>
              Clear Search
            </button>
          </div>
        )}

        {/* Populated Table */}
        {!loading && !error && filteredLeads.length > 0 && (
          <div className="table-responsive">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Customer Name</th>
                  <th>Masked Mobile</th>
                  <th>Net Weight & Purity</th>
                  <th>Pure Gold</th>
                  <th>Selected Plan</th>
                  <th>Approved Loan</th>
                  <th>Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => {
                  const dateStr = lead.submittedAt
                    ? new Date(lead.submittedAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '—';

                  return (
                    <tr key={lead.applicationId || lead._id}>
                      {/* Application ID */}
                      <td className="cell-app-id">{lead.applicationId}</td>

                      {/* Customer Name */}
                      <td className="cell-customer">{lead.customerName}</td>

                      {/* Masked Mobile (9876XXXX10 format) */}
                      <td className="cell-mobile">{lead.maskedMobile || '—'}</td>

                      {/* Net Weight & Purity */}
                      <td className="cell-weight">
                        <span className="weight-net">{lead.netWeightGrams} g</span>
                        <span className="weight-purity">{lead.purityKarat}K</span>
                      </td>

                      {/* Pure Gold Content */}
                      <td style={{ fontWeight: 600 }}>
                        {formatGrams(lead.pureGoldWeightGrams)}
                      </td>

                      {/* Selected Plan */}
                      <td className="cell-plan">
                        <span className="badge badge-gold">
                          {lead.selectedPlanName || lead.selectedPlanId}
                        </span>
                      </td>

                      {/* Approved Max Loan */}
                      <td className="cell-amount">
                        {formatINR(lead.maxEligibleLoanINR)}
                      </td>

                      {/* Submitted At */}
                      <td className="cell-date">{dateStr}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
