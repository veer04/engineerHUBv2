import React, { useEffect, useLayoutEffect, useState } from "react";
import "./profiledashboarduserview.css";
import ProfileWithFollowAndMail from "../ProfileWithFollowAndMail/ProfileWithFollowAndMail";
import UserStatsSection from "../UserStatsSection/UserStatsSection";
import UserProfileAboutDesc from "../UserProfileAboutDesc/UserProfileAboutDesc";
import UserViewStudentFollow from "../UserViewStudentFollow/UserViewStudentFollow";
import AchievementsResume from "../AchievementsResume/AchievementsResume";
import CertificationsResume from "../CertificationsResume/CertificationsResume";
import ProjectsResume from "../ProjectsResume/ProjectsResume";
import YourActivitySection from "../../YourActivitySection/YourActivitySection";
import MoreAboutYourCollegeSection from "../MoreAboutYourCollegeSection/MoreAboutYourCollegeSection";
import EducationResume from "../EducationResume/EducationResume";
import ExperienceResume from "../ExperienceResume/ExperienceResume";
import SkillsResume from "../SkillsResume/SkillsResume";
import { getUserId, isUserLoggedIn } from "../../../../features/User/UserDetails";
import axios from "axios";
import { API_URL, Bucket_URL } from "../../../../services/APIUtils";
import { getAccessToken } from "../../../../features/getCookieValues";
import UserViewStudentFollowAlsoFollow from "../UserViewStudentFollow/UserViewStudentFollowAlsoFollow";
import { useParams } from "react-router-dom";
import AdsenseComp from "../../../AdsenseComp/AdsenseComp";

const ProfileDashboardUserView = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 900);
  const [DashboardAdminData, setDashboardAdminData] = useState(null);
  const [recommendationData, setRecommendationData] = useState([]);
  const [fellowUsers, setFellowUsers] = useState([]);
  const [followUsers, setFollowUsers] = useState([]);
  const [aboutData, setAboutData] = useState(null);
  const [clubData, setClubData] = useState(null);
  const [almaData, setAlmaData] = useState(null);
  const [streakData, setStreakData] = useState([]);
  const [jobData, setJobData] = useState([]);
  const [internshipData, setInternshipData] = useState([]);
  const [postData, setPostData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { userId } = useParams();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [userId]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 900);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const getPublicDashboardData = async () => {
    try {
      const headers = {};
      if (isUserLoggedIn()) {
        const token = getAccessToken();
        if (token) headers.accesstoken = token;
      }
      const response = await axios.get(
        `${API_URL}api/v1/userDashboard/public/${userId}`,
        { headers }
      );
      if (response.status === 200) {
        setDashboardAdminData(response.data.data.data);
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
    }
  };

  useEffect(() => {
    setDashboardAdminData(null);
    setStreakData([]);
    setJobData([]);
    setInternshipData([]);
    setPostData([]);
    getPublicDashboardData();
  }, [userId]); // Run only when userId changes

  useEffect(() => {
    if (!DashboardAdminData) return;

    const collegeId = DashboardAdminData?.educationDetails?.[0]?.collegeId?._id;
    if (collegeId) {
      // getFellowUsersData(collegeId);
      getCollegeDetails(collegeId, "about");
      getCollegeDetails(collegeId, "club");
      getCollegeDetails(collegeId, "almas");
    }

    if (userId) {
      getActivityData(userId, "streak");
      if (DashboardAdminData?.role === "Alumni") {
        getActivityData(userId, "job");
        getActivityData(userId, "internship");
      }
      getActivityData(userId, "post");
    }
  }, [DashboardAdminData, userId]); // Runs only when `DashboardAdminData` or `userId` changes

  const getActivityData = async (userId, section) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}api/v1/userDashboard/activity-area`,
        {
          params: { userId, section, limit: 10, page: 1 },
        }
      );

      if (response.status === 200) {
        const { data } = response.data;
        switch (section) {
          case "streak":
            setStreakData(data);
            break;
          case "job":
            setJobData(data.applications);
            break;
          case "internship":
            setInternshipData(data.applications);
            break;
          case "post":
            setPostData(data.applications);
            break;
          default:
            setError("Invalid section provided.");
        }
      }
    } catch (error) {
      console.error("Error fetching activity data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCollegeDetails = async (collegeId, section) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}api/v1/userDashboard/college-details`,
        {
          params: { collegeId, section },
        }
      );
      if (response.status === 200) {
        switch (section) {
          case "about":
            setAboutData(response.data.data);
            break;
          case "club":
            setClubData(response.data.data);
            break;
          case "almas":
            setAlmaData(response.data.data);
            break;
          default:
            setError("Invalid section.");
        }
      }
    } catch (error) {
      console.error("Error fetching college details:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFellowUsersData = async (collegeId) => {
    if (!collegeId) return;
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}api/v1/userDashboard/fellow-users`,
        {
          params: { collegeId, limit: 10, page: 1 },
        }
      );
      if (response.data) setFellowUsers(response.data.data);
    } catch (error) {
      console.error("Error fetching fellow users:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleRedirect = () => {
    window.open(`https://www.cosdata.io/students`, "_blank");
  };

  return (
    <>
      <main className="profile-dashboard-user-view-main">
        <div className="left-profile-dashboard-user">
          <ProfileWithFollowAndMail DashboardAdminData={DashboardAdminData} />

          <div style={{ marginTop: 10 }}>
            <UserStatsSection DashboardAdminData={DashboardAdminData} />
          </div>

          {/* Other students from college & unavailable banner commented out per design update */}
          {/* {isMobile ? null : (
            <>
              {DashboardAdminData?.educationDetails?.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <UserViewStudentFollow
                      fellowUsers={fellowUsers}
                      title={
                        DashboardAdminData?.educationDetails?.[0]?.collegeId
                          ?.collegeName
                          ? `Other students from ${DashboardAdminData.educationDetails[0].collegeId.collegeName}`
                          : "Other students from your college"
                      }
                    />
                  </div>
                )}

              {followUsers.followings && (
                <div style={{ marginTop: 10 }}>
                  <UserViewStudentFollowAlsoFollow
                    followUsers={followUsers}
                    DashboardAdminData={DashboardAdminData}
                    title={`${
                      DashboardAdminData && DashboardAdminData.firstName
                    } also follows`}
                  />
                </div>
              )}

              <div style={{ marginTop: 10 }}>
                <img
                  onClick={handleRedirect}
                  alt="banner"
                  className="user-view-img"
                  style={{ borderRadius: 8, cursor: "pointer" }}
                  src={`${Bucket_URL}banner-cosdata-mobile.png`}
                />
              </div>
            </>
          )} */}
        </div>

        <div className="right-profile-dashboard-user">
          <div className="resume-sheet-panel">
            {/* Editorial Resume Header */}
            <header className="resume-sheet-header">
              <h1 className="resume-sheet-name">
                {DashboardAdminData
                  ? [DashboardAdminData.firstName, DashboardAdminData.lastName]
                      .filter(Boolean)
                      .join(" ") || "engineerHUB Member"
                  : "Candidate Resume"}
              </h1>
              <p className="resume-sheet-meta">
                {(() => {
                  const exp = DashboardAdminData?.experienceDetails?.[0];
                  const desig = (exp?.designation || "").trim();
                  const org = (exp?.organisationName || "").trim();
                  const college = (
                    DashboardAdminData?.educationDetails?.[0]?.collegeId
                      ?.collegeName || ""
                  ).trim();
                  const roleLine =
                    desig && org
                      ? desig.toLowerCase().includes(org.toLowerCase())
                        ? desig
                        : `${desig} at ${org}`
                      : desig || org || null;
                  return (
                    [roleLine, college].filter(Boolean).join(" • ") ||
                    "engineerHUB Member"
                  );
                })()}
              </p>
            </header>

            {/* Classy Two-Column Resume Body */}
            <div className="resume-sheet-columns">
              <div className="resume-sheet-main-col">
                <UserProfileAboutDesc DashboardAdminData={DashboardAdminData} />
                <ExperienceResume DashboardAdminData={DashboardAdminData} />
                <EducationResume DashboardAdminData={DashboardAdminData} />
                <ProjectsResume DashboardAdminData={DashboardAdminData} />
              </div>

              <aside className="resume-sheet-side-col">
                <SkillsResume DashboardAdminData={DashboardAdminData} />
                <CertificationsResume DashboardAdminData={DashboardAdminData} />
                <AchievementsResume DashboardAdminData={DashboardAdminData} />
              </aside>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <YourActivitySection
              streakData={streakData}
              jobData={jobData}
              internshipData={internshipData}
              postData={postData}
              isUserView={true}
              userId={userId}
              profileRole={DashboardAdminData?.role}
            />
          </div>

          {/* Mobile other students from college & unavailable banner commented out */}
          {/* {isMobile ? (
            <>
              {DashboardAdminData?.educationDetails?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <UserViewStudentFollow
                    fellowUsers={fellowUsers}
                    title={
                      DashboardAdminData?.educationDetails?.[0]?.collegeId
                        ?.collegeName
                        ? `Other students from ${DashboardAdminData.educationDetails[0].collegeId.collegeName}`
                        : "Other students from your college"
                    }
                  />
                </div>
              )}

              {followUsers.followings && (
                <div style={{ marginTop: 12 }}>
                  <UserViewStudentFollowAlsoFollow
                    followUsers={followUsers}
                    title={
                      DashboardAdminData?.firstName
                        ? `${DashboardAdminData.firstName} also follows`
                        : "Following"
                    }
                  />
                </div>
              )}

              <div style={{ marginTop: 12 }}>
                <img
                  onClick={handleRedirect}
                  alt="banner"
                  className="user1-view-img"
                  style={{ borderRadius: 12, cursor: "pointer" }}
                  src={`${Bucket_URL}banner-cosdata-mobile.png`}
                />
              </div>
            </>
          ) : null} */}
        </div>
        {/*
        <div className="d-flex justify-content-center mb-3">
          <AdsenseComp adSlot="1464856375" />
        </div>
        */}
      </main>
    </>
  );
};

export default ProfileDashboardUserView;
