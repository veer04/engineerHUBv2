import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import axios from "axios";
import { API_URL } from "../../../services/APIUtils";
import {
  getAccessToken,
  getUserEmail,
  getUserRole,
  isUserLoggedIn,
} from "../../../features/User/UserDetails";
import Page404 from "../../Maintenance/Page404";
import "../ReferralAdminPage.css";
import "./JoubDashboard.css";
import {
  FaBuilding,
  FaUserPlus,
  FaEye,
  FaCheckCircle,
  FaLayerGroup,
  FaDatabase,
  FaArchive,
} from "react-icons/fa";
import CreateEmployerSection from "./CreateEmployerSection";
import EmployerProfilesSection from "./EmployerProfilesSection";
import PreviewOpportunitiesSection from "./PreviewOpportunitiesSection";
import LiveOpportunitiesSection from "./LiveOpportunitiesSection";
import WarehouseSection from "./WarehouseSection";
import ArchivedSection from "./ArchivedSection";

export default function JoubDashboard() {
  const navigate = useNavigate();
  const { section } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Admin access validation consistent with engineerHUB admin pages
  const allowedEmailIds = [
    "rishabhs883@gmail.com",
    "career@engineerhub.in",
  ];
  const userEmail = getUserEmail() ? getUserEmail().toLowerCase() : "";
  const userRole = getUserRole();
  const isAuthorized =
    isUserLoggedIn() &&
    (allowedEmailIds.includes(userEmail) || userRole === "Admin");

  if (!isAuthorized) {
    return <Page404 />;
  }

  // Active section state: overview, create-employer, preview, employers, live
  const activeTab = section || searchParams.get("tab") || "overview";

  const handleTabChange = (tabKey) => {
    if (tabKey === "overview") {
      navigate("/admin/joub");
    } else {
      navigate(`/admin/joub/${tabKey}`);
    }
  };

  const [stats, setStats] = useState({
    companies: 0,
    preview: 0,
    live: 0,
  });

  useEffect(() => {
    let isMounted = true;
    const fetchCounts = async () => {
      try {
        const token = getAccessToken();
        const headers = {
          accessToken: token,
          authorization: `Bearer ${token}`,
        };
        const [empRes, prevRes, liveRes] = await Promise.allSettled([
          axios.get(`${API_URL}api/v1/joub/employers`, { headers }),
          axios.get(`${API_URL}api/v1/joub/preview?page=1&limit=1`, { headers }),
          axios.get(`${API_URL}api/v1/joub/live`, { headers }),
        ]);

        if (!isMounted) return;

        const prevPayload =
          prevRes.status === "fulfilled" ? prevRes.value?.data?.data : null;

        setStats({
          companies:
            empRes.status === "fulfilled" && Array.isArray(empRes.value?.data?.data)
              ? empRes.value.data.data.length
              : 0,
          preview:
            typeof prevPayload?.total === "number"
              ? prevPayload.total
              : Array.isArray(prevPayload)
              ? prevPayload.length
              : 0,
          live:
            liveRes.status === "fulfilled" && Array.isArray(liveRes.value?.data?.data)
              ? liveRes.value.data.data.length
              : 0,
        });
      } catch (err) {
        if (isMounted) {
          setStats({ companies: 0, preview: 0, live: 0 });
        }
      }
    };

    fetchCounts();
    return () => {
      isMounted = false;
    };
  }, []);

  const sectionsConfig = [
    {
      id: "create-employer",
      title: "Create Employer Account",
      shortTitle: "Create Employer",
      description: "Quickly onboard companies and career URLs.",
      icon: <FaUserPlus />,
      iconClass: "icon-blue",
      badge: "Step A",
    },
    {
      id: "warehouse",
      title: "Warehouse & Other Segment",
      shortTitle: "Warehouse",
      description: "Inspect raw queue & filtered non-tech jobs.",
      icon: <FaDatabase />,
      iconClass: "icon-blue",
      badge: "Queue",
    },
    {
      id: "preview-opportunities",
      title: "Preview",
      shortTitle: "Preview",
      description: "Review AI-refined listings and approve.",
      icon: <FaEye />,
      iconClass: "icon-amber",
      badge: "Step B",
    },
    {
      id: "employer-profiles",
      title: "Employer Profiles",
      shortTitle: "Employer Profiles",
      description: "Manage company profiles & scraper status.",
      icon: <FaBuilding />,
      iconClass: "icon-emerald",
      badge: "Step C",
    },
    {
      id: "live-opportunities",
      title: "Live",
      shortTitle: "Live",
      description: "Inspect live opportunities and links.",
      icon: <FaCheckCircle />,
      iconClass: "icon-purple",
      badge: "Step D",
    },
    {
      id: "archived",
      title: "Archive & Favorites",
      shortTitle: "Archive",
      description: "Archived & favorited listings ready to publish.",
      icon: <FaArchive />,
      iconClass: "icon-amber",
      badge: "Saved",
    },
  ];

  return (
    <div className="referral-admin-layout">
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
        <title>Joub System | Admin Panel</title>
      </Helmet>

      {/* Admin Sidebar Navigation */}
      <aside className="referral-admin-sidebar">
        <div className="sidebar-brand">
          <h2>Admin Panel</h2>
        </div>
        <nav className="sidebar-nav">
          <button
            className="referral-sidebar-btn"
            onClick={() => navigate("/admin/referrals?pageNo=1&limit=30")}
          >
            <span>Bookings</span>
          </button>
          <button
            className="referral-sidebar-btn"
            onClick={() => navigate("/admin/meetings?pageNo=1&limit=30")}
          >
            <span>Meetings</span>
          </button>
          <button
            className="referral-sidebar-btn"
            onClick={() => navigate("/admin/hirings?pageNo=1&limit=30")}
          >
            <span>Hirings</span>
          </button>
          <button
            className="referral-sidebar-btn"
            onClick={() => navigate("/admin/digital-products?pageNo=1&limit=30")}
          >
            <span>Digital Products</span>
          </button>
          <button
            className="referral-sidebar-btn"
            onClick={() => navigate("/admin/subscriptions?pageNo=1&limit=30")}
          >
            <span>Subscriptions</span>
          </button>
          <button
            className="referral-sidebar-btn"
            onClick={() => navigate("/admin/upload")}
          >
            <span>Upload</span>
          </button>
          <button
            className="referral-sidebar-btn active"
            onClick={() => navigate("/admin/joub")}
          >
            <span>Joub</span>
          </button>
        </nav>
      </aside>

      {/* Main Joub Content Area */}
      <main className="referral-admin-main">
        <div className="referral-admin-page">
          <div className="joub-admin-container">
            {/* Sub-Navigation Tabs */}
            <nav className="joub-tabs-nav" aria-label="Joub Dashboard Sections">
              <button
                className={`joub-tab-btn ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => handleTabChange("overview")}
              >
                <FaLayerGroup />
                <span>Dashboard Overview</span>
              </button>
              {sectionsConfig.map((sec) => (
                <button
                  key={sec.id}
                  className={`joub-tab-btn ${activeTab === sec.id ? "active" : ""}`}
                  onClick={() => handleTabChange(sec.id)}
                >
                  {sec.icon}
                  <span>{sec.shortTitle}</span>
                </button>
              ))}
            </nav>

            {/* Section Views */}
            {activeTab === "overview" && (
              <div className="joub-overview-content">
                {/* Stats Summary */}
                <div className="joub-stats-bar">
                  <div className="joub-stat-item">
                    <span className="joub-stat-label">Managed Companies</span>
                    <span className="joub-stat-value">{stats.companies}</span>
                    <span className="joub-stat-subtext">Admin-managed profiles</span>
                  </div>
                  <div className="joub-stat-item">
                    <span className="joub-stat-label">Preview Queue</span>
                    <span className="joub-stat-value">{stats.preview}</span>
                    <span className="joub-stat-subtext">Awaiting admin review</span>
                  </div>
                  <div className="joub-stat-item">
                    <span className="joub-stat-label">Live Opportunities</span>
                    <span className="joub-stat-value">{stats.live}</span>
                    <span className="joub-stat-subtext">Active on engineerHUB</span>
                  </div>
                  <div className="joub-stat-item">
                    <span className="joub-stat-label">AI Refinement</span>
                    <span className="joub-stat-value">Active</span>
                    <span className="joub-stat-subtext">Vertex AI model ready</span>
                  </div>
                </div>

                {/* Compact Interactive Section Cards */}
                <div className="joub-overview-grid">
                  {sectionsConfig.map((sec) => (
                    <div
                      key={sec.id}
                      className="joub-section-card"
                      onClick={() => handleTabChange(sec.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleTabChange(sec.id);
                        }
                      }}
                    >
                      <div className="joub-card-top-row">
                        <div className={`joub-card-icon-wrap ${sec.iconClass}`}>
                          {sec.icon}
                        </div>
                        <span className="joub-badge-step">{sec.badge}</span>
                      </div>
                      <div className="joub-card-body">
                        <h3>{sec.title}</h3>
                        <p>{sec.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "create-employer" && (
              <CreateEmployerSection onNavigateTab={handleTabChange} />
            )}

            {activeTab === "preview-opportunities" && (
              <PreviewOpportunitiesSection onNavigateTab={handleTabChange} />
            )}

            {activeTab === "employer-profiles" && (
              <EmployerProfilesSection onNavigateTab={handleTabChange} />
            )}

            {activeTab === "live-opportunities" && (
              <LiveOpportunitiesSection onNavigateTab={handleTabChange} />
            )}

            {activeTab === "warehouse" && <WarehouseSection />}

            {activeTab === "archived" && <ArchivedSection />}
          </div>
        </div>
      </main>
    </div>
  );
}
