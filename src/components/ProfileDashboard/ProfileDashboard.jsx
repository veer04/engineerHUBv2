import React, { useEffect, useRef, useState } from "react";
import "./profiledashboard.css";
import ProfileWithPostEditShare from "./ProfileWithPostEditShare/ProfileWithPostEditShare";
import ProfileCompletionSection from "./ProfileCompletionSection/ProfileCompletionSection";
import RecommendedSection from "./RecommendedSection/RecommendedSection";
import PerformanceSection from "./PerformanceSection/PerformanceSection";
import YourActivitySection from "./YourActivitySection/YourActivitySection";
import ProfileWithFollowAndMail from "./UserViewProfileDashboard/ProfileWithFollowAndMail/ProfileWithFollowAndMail";
import UserStatsSection from "./UserViewProfileDashboard/UserStatsSection/UserStatsSection";
import { getUserId, getUserRole, isUserLoggedIn } from "../../features/User/UserDetails";
import { API_URL, Bucket_URL } from "../../services/APIUtils";
import axios from "axios";
import { getAccessToken } from "../../features/getCookieValues";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { buildLoginRedirectTarget } from "./ProfileEntryRedirect";
import ProfileDashboardUserView from "./UserViewProfileDashboard/ProfileDashboardUserView/ProfileDashboardUserView";
import AdsenseComp from "../AdsenseComp/AdsenseComp";
import SubscriptionInfoModal from "../SubscriptionModal/SubscriptionInfoModal";

const ProfileDashboardOwnView = ({ currentUserId, userId }) => {
  const [privateDashboardData, setPrivateDashboardData] = useState(null);
  const [privateDashboardDataForComp, setPrivateDashboardDataForComp] =
    useState(null);
  const [completionLoading, setCompletionLoading] = useState(true);

  const [streakData, setStreakData] = useState(null);
  const [jobData, setJobData] = useState(null);
  const [internshipData, setInternshipData] = useState(null);
  const [postData, setPostData] = useState(null);
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const leftStickyRef = useRef(null);
  const [leftStickyTop, setLeftStickyTop] = useState(96);

  useEffect(() => {
    const el = leftStickyRef.current;
    if (!el) return undefined;

    const updateStickyTop = () => {
      const rootFontSize =
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const navbarHeightVar = getComputedStyle(document.documentElement)
        .getPropertyValue("--navbar-height")
        .trim();
      let navbarPx = 78;
      if (navbarHeightVar.endsWith("rem")) {
        navbarPx = parseFloat(navbarHeightVar) * rootFontSize;
      } else if (navbarHeightVar.endsWith("px")) {
        navbarPx = parseFloat(navbarHeightVar);
      }
      const topGap = Math.round(navbarPx + 18);
      const bottomGap = 20;
      const nextTop = Math.min(topGap, window.innerHeight - el.offsetHeight - bottomGap);
      setLeftStickyTop((prev) => (prev === nextTop ? prev : nextTop));
    };

    updateStickyTop();

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateStickyTop);
      resizeObserver.observe(el);
    }
    window.addEventListener("resize", updateStickyTop);

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, []);

  const getPrivateDashboardData = async () => {
    try {
      const config = {
        accessToken: getAccessToken(),
      };
      const response = await axios.get(
        `${API_URL}api/v1/userDashboard/private`,
        {
          headers: config,
        }
      );

      if (response.status === 200) {
        // console.log(response.data, "Private Admin Data");

        const data = response.data;
        setPrivateDashboardData(data.data.data);
        setPrivateDashboardDataForComp(data.data.profileStatus);
      } else {
        console.error("Unexpected response status:", response.status);
      }
    } catch (error) {
      console.error(
        "Error fetching profile data:",
        error.response || error.message
      );
    } finally {
      setCompletionLoading(false);
    }
  };

  useEffect(() => {
    getPrivateDashboardData();
  }, []);

  const getActivityData = async (currentUserId, section) => {
    setLoading(true);
    let currentPage = 1; // Start from page 1
    const pageLimit = 10; // Fetch data in chunks
    let allData = [];

    try {
      while (true) {
        const response = await axios.get(
          `${API_URL}api/v1/userDashboard/activity-area?userId=${currentUserId}&section=${section}&limit=${pageLimit}&page=${currentPage}`
        );

        if (response.status === 200 && response.data.data) {
          let newData = [];

          if (section === "streak") {
            newData = Array.isArray(response.data.data)
              ? response.data.data
              : [];
            setStreakData((prevData) => [...(prevData || []), ...newData]);
          } else if (section === "job") {
            newData = Array.isArray(response.data.data.applications)
              ? response.data.data.applications
              : [];

            setJobData((prevData) => {
              const updatedData = [...(prevData || []), ...newData];
              return updatedData.slice(0, 100); // Ensure jobData never exceeds 100 items
            });

            if (allData.length + newData.length >= 100) break; // Stop fetching if 100 items are reached
          } else if (section === "internship") {
            newData = Array.isArray(response.data.data.applications)
              ? response.data.data.applications
              : [];
            setInternshipData((prevData) => [...(prevData || []), ...newData]);
          } else if (section === "post") {
            newData = Array.isArray(response.data.data.applications)
              ? response.data.data.applications
              : [];
            setPostData((prevData) => [...(prevData || []), ...newData]);
          } else {
            setError("Unexpected response format.");
            break;
          }

          if (newData.length === 0) break; // Stop fetching if no new data

          allData = [...allData, ...newData];
          currentPage++; // Increment page

          if (section === "job" && allData.length >= 100) break; // Stop fetching jobData beyond 100 items
        } else {
          break;
        }
      }
    } catch (error) {
      console.log("Error getting the data:", error);
      setError("Error fetching Activity data.");
    } finally {
      setLoading(false);
    }
  };

  const hasFetchedActivityRef = useRef(null);

  useEffect(() => {
    if (!privateDashboardData || !currentUserId) return;
    if (hasFetchedActivityRef.current === String(currentUserId)) return;
    hasFetchedActivityRef.current = String(currentUserId);

    setStreakData([]);
    setJobData([]);
    setInternshipData([]);
    setPostData([]);

    const role = privateDashboardData.role || getUserRole();
    getActivityData(currentUserId, "streak");
    if (role === "Alumni") {
      getActivityData(currentUserId, "job");
      getActivityData(currentUserId, "internship");
    }
    getActivityData(currentUserId, "post");
  }, [privateDashboardData, currentUserId]);

  const handleRedirect = () => {
    window.open(`https://www.cosdata.io/students`, "_blank");
  };

  return (
    <>
      <main className="main-profile-dashboard">
        <div className="main-profile-dashboard-panel">
          <div className="main-profile-dashboard-left">
            <div
              ref={leftStickyRef}
              className="main-profile-dashboard-left-sticky"
              style={{ "--profile-left-sticky-top": `${leftStickyTop}px` }}
            >
              <ProfileWithPostEditShare
                privateDashboardData={privateDashboardData}
                setPrivateDashboardData={setPrivateDashboardData}
              />
              <div style={{ marginTop: 20 }}>
                <ProfileCompletionSection
                  privateDashboardData={privateDashboardDataForComp}
                  isLoading={completionLoading}
                />
              </div>
              {/*
              <img
                onClick={handleRedirect}
                className="profile-dashboard-rectangle-img-1"
                style={{ marginTop: 20, borderRadius: 8, cursor: "pointer" }}
                src={`${Bucket_URL}banner-cosdata-mobile.png`}
                alt="banner"
              />
              */}
            </div>
          </div>

          <div className="main-profile-dashboard-right">
            <RecommendedSection />
            <div style={{ marginTop: 15 }}>
              <PerformanceSection />
            </div>

            <div style={{ marginTop: 15 }}>
              <YourActivitySection
                streakData={streakData}
                jobData={jobData}
                internshipData={internshipData}
                postData={postData}
                profileRole={privateDashboardData?.role || getUserRole()}
              />
            </div>
          </div>
        </div>

        {/*
        <img
          onClick={handleRedirect}
          style={{
            marginTop: 20,
            // padding: "10px",
            borderRadius: 8,
            marginBottom: 80,
            cursor: "pointer",
          }}
          className="profile-dashboard-rectangle-img-2"
          src={`${Bucket_URL}banner-cosdata-mobile.png`}
          alt="banner"
        />
        */}

        {/*AD - 19}
        <div className="d-flex justify-content-center mb-3">
          <AdsenseComp adSlot="1464856375" />
        </div>
        */}
        
        {isUserLoggedIn() && getUserRole() === "Alumni" && (!userId || userId === getUserId()) && (
          <SubscriptionInfoModal />
        )}
      </main>
    </>
  );
};

const ProfileDashboard = () => {
  const currentUserId = getUserId();
  const { userId } = useParams();
  const location = useLocation();
  const params = new URLSearchParams(location.search || "");
  const isDashboardScoped =
    params.get("scope") === "dashboard" || params.get("own") === "1";

  if (isDashboardScoped) {
    if (!isUserLoggedIn() || !currentUserId) {
      const target = `${location.pathname}${location.search}${location.hash}`;
      try {
        sessionStorage.setItem("redirectToAuth", "true");
        sessionStorage.setItem("redirectToAuthLink", target);
      } catch (_e) {}
      return <Navigate to={buildLoginRedirectTarget(target)} replace />;
    }
    if (userId && String(userId) !== String(currentUserId)) {
      return <Navigate to="/profile" replace />;
    }
  }

  if (userId && userId != currentUserId) {
    return <ProfileDashboardUserView />;
  }

  return <ProfileDashboardOwnView currentUserId={currentUserId} userId={userId} />;
};

export default ProfileDashboard;
