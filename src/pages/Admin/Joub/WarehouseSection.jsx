import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
import { showJoubToast } from "./joubToast";
import {
  FaDatabase,
  FaPlay,
  FaSearch,
  FaTimes,
  FaArrowUp,
  FaSpinner,
  FaCheckCircle,
  FaFilter,
  FaExternalLinkAlt,
} from "react-icons/fa";

export default function WarehouseSection() {
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    pending: 0,
    technical: 0,
    other: 0,
    failed: 0,
  });
  const [workerRunning, setWorkerRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [segment, setSegment] = useState("other"); // all | pending | technical | other | failed
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [triggering, setTriggering] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchWarehouse = async (targetPage = page) => {
    setLoading(true);
    try {
      const token = getAccessToken();
      const params = {
        segment,
        page: targetPage,
        limit: 50,
      };
      if (debouncedSearch) params.search = debouncedSearch;

      const res = await axios.get(`${API_URL}api/v1/joub/warehouse`, {
        params,
        headers: {
          accessToken: token,
          authorization: `Bearer ${token}`,
        },
      });

      const payload = res.data?.data;
      if (res.data?.success && payload) {
        setItems(Array.isArray(payload.items) ? payload.items : []);
        setCounts(
          payload.counts || {
            all: 0,
            pending: 0,
            technical: 0,
            other: 0,
            failed: 0,
          }
        );
        setWorkerRunning(Boolean(payload.worker?.isRunning));
        setTotalCount(payload.total || 0);
        setTotalPages(payload.totalPages || 1);
      } else {
        setItems([]);
      }
    } catch (err) {
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to load warehouse items."
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouse(page);
  }, [page, segment, debouncedSearch]);

  const handleProcessQueue = async () => {
    setTriggering(true);
    try {
      const token = getAccessToken();
      const res = await axios.post(
        `${API_URL}api/v1/joub/warehouse/process`,
        { limit: 25 },
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );
      showJoubToast(
        "success",
        res.data?.message || "Sequential warehouse processing started.",
        4500
      );
      fetchWarehouse(page);
    } catch (err) {
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to start warehouse worker."
      );
    } finally {
      setTriggering(false);
    }
  };

  const handlePromoteToPreview = async (item) => {
    try {
      const token = getAccessToken();
      const res = await axios.post(
        `${API_URL}api/v1/joub/warehouse/${item._id}/promote`,
        {},
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );
      showJoubToast(
        "success",
        res.data?.message || `"${item.opportunityName}" promoted to Preview Queue.`,
        4500
      );
      fetchWarehouse(page);
    } catch (err) {
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to promote warehouse listing."
      );
    }
  };

  return (
    <div className="joub-warehouse-section">
      <div className="joub-section-header-row">
        <div>
          <h2>Scraped Warehouse &amp; Filter Segments</h2>
          <p>
            All raw scraped jobs land here first, then get filtered &amp; AI-refined one-by-one into Preview Queue (Technical) or Other (Non-Tech).
          </p>
        </div>

        <button
          type="button"
          className="submit-action-btn btn-primary btn-sm"
          onClick={handleProcessQueue}
          disabled={triggering || workerRunning || counts.pending === 0}
        >
          {triggering || workerRunning ? (
            <FaSpinner className="spinner-icon" />
          ) : (
            <FaPlay />
          )}
          {workerRunning
            ? "Processing Queue..."
            : `Process Queue (${counts.pending} Pending)`}
        </button>
      </div>

      {/* Search & Segment Switch */}
      <div className="joub-filter-toolbar">
        <div className="joub-search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search warehouse by title, company, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
            >
              <FaTimes />
            </button>
          )}
        </div>

        <div className="joub-type-switch">
          {[
            { key: "other", label: `Other / Non-Tech (${counts.other})` },
            { key: "pending", label: `Pending (${counts.pending})` },
            { key: "technical", label: `Technical (${counts.technical})` },
            { key: "all", label: `All (${counts.all})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`type-switch-btn ${segment === tab.key ? "active" : ""}`}
              onClick={() => {
                setSegment(tab.key);
                setPage(1);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="joub-table-container">
        {loading ? (
          <div className="joub-loading-container">
            <FaSpinner className="spinner-icon" />
            <span>Loading warehouse items...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="joub-empty-container">
            <FaDatabase className="empty-icon" />
            <h3>No Listings in This Segment</h3>
            <p>
              {segment === "other"
                ? "No non-technical jobs filtered out into Other yet."
                : "New scraped jobs will appear here before sequential AI processing."}
            </p>
          </div>
        ) : (
          <table className="joub-table compact-table">
            <thead>
              <tr>
                <th>Opportunity</th>
                <th>Company</th>
                <th>Segment / Status</th>
                <th>Category &amp; Filter Reason</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong className="joub-cell-truncate live-title-text" title={item.opportunityName}>
                      {item.opportunityName}
                    </strong>
                    <span style={{ fontSize: "0.75rem", color: "#64748b", display: "inline-flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
                      {item.opportunityType} • {item.city || item.opportunityLocation}
                      {item.jobId && (
                        <>
                          <span>•</span>
                          <span className="job-id-pill" title={`Job ID: ${item.jobId}`}>
                            ID: {item.jobId}
                          </span>
                        </>
                      )}
                    </span>
                  </td>
                  <td>
                    <strong>{item.organisationName}</strong>
                  </td>
                  <td>
                    <span
                      className={`warehouse-status-pill ${item.segment || "pending"}`}
                    >
                      {item.segment === "technical"
                        ? "Technical (Promoted)"
                        : item.segment === "other"
                        ? "Other (Non-Tech)"
                        : "Pending"}
                    </span>
                  </td>
                  <td style={{ maxWidth: "320px" }}>
                    <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1e293b" }}>
                      {item.matchedCategory || "Queued"}
                    </div>
                    {item.filterReason && (
                      <div style={{ fontSize: "0.75rem", color: "#64748b", lineHeight: 1.35 }}>
                        {item.filterReason}
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="table-row-actions" style={{ justifyContent: "flex-end" }}>
                      <a
                        href={item.applyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="compact-action-btn view"
                      >
                        <FaExternalLinkAlt /> Source
                      </a>
                      {item.warehouseStatus !== "promoted" && (
                        <button
                          type="button"
                          className="compact-action-btn publish"
                          onClick={() => handlePromoteToPreview(item)}
                          title="Manually promote into Preview Queue"
                        >
                          <FaArrowUp /> Promote
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && totalCount > 0 && totalPages > 1 && (
        <div className="joub-pagination-bar">
          <span className="joub-page-info">
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount} items)
          </span>
          <div className="joub-page-controls">
            <button
              type="button"
              className="joub-page-btn"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="joub-page-btn"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
