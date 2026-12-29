import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./profilewithfollowandmail.css";
import {
  FaRegStar,
  FaStar,
  FaUserCircle,
  FaLock,
  FaFileAlt,
} from "react-icons/fa";
import { FaGraduationCap } from "react-icons/fa6";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { FiMail, FiExternalLink } from "react-icons/fi";
import axios from "axios";
import { API_URL } from "../../../../services/APIUtils";
import {
  getUserId,
  isUserLoggedIn,
} from "../../../../features/User/UserDetails";
import { getInitials } from "../../../../features/User/avatarUtils";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getAccessToken } from "../../../../features/getCookieValues";
import { useNavigate, useParams } from "react-router-dom";
import ProfileCardDoodleBg from "../../ProfileCardDoodleBg";

const ProfileWithFollowAndMail = ({ DashboardAdminData }) => {
  const { userId: profileId } = useParams();
  const navigate = useNavigate();

  const [starCount, setStarCount] = useState(0);
  const [isStarred, setIsStarred] = useState(false);
  const [isStarring, setIsStarring] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showPrivateResumeModal, setShowPrivateResumeModal] = useState(false);

  useEffect(() => {
    setImageBroken(false);
    setStarCount(Number(DashboardAdminData?.likes || 0));
    setIsStarred(Boolean(DashboardAdminData?.isStarred));
  }, [DashboardAdminData]);

  const fullName = DashboardAdminData
    ? [DashboardAdminData.firstName, DashboardAdminData.lastName]
        .filter(Boolean)
        .join(" ") || "engineerHUB Member"
    : "Loading...";

  const subtitle = (
    DashboardAdminData?.aboutMe ||
    DashboardAdminData?.bio ||
    ""
  ).trim();

  const collegeName =
    DashboardAdminData?.educationDetails?.[0]?.collegeId?.collegeName || "";
  const orgName =
    DashboardAdminData?.experienceDetails?.[0]?.organisationName || "";

  const isResumePublic =
    DashboardAdminData?.isResumePublic !== false &&
    Boolean(DashboardAdminData?.resume);

  const handleViewResume = () => {
    if (isResumePublic && DashboardAdminData?.resume) {
      window.open(DashboardAdminData.resume, "_blank", "noopener,noreferrer");
      return;
    }
    setShowPrivateResumeModal(true);
  };

  const handleContactClick = () => {
    if (!DashboardAdminData?.email) {
      toast.info("Contact email is not available for this user.");
      return;
    }
    window.location.href = `mailto:${DashboardAdminData.email}`;
  };

  const handleStarClick = async () => {
    if (!isUserLoggedIn() || !getAccessToken()) {
      setShowLoginModal(true);
      return;
    }

    const viewerId = getUserId();
    if (viewerId && profileId && String(viewerId) === String(profileId)) {
      toast.info("You cannot star your own profile.");
      return;
    }

    if (!profileId || isStarring) return;

    const token = getAccessToken();
    const nextStarred = !isStarred;
    const prevCount = starCount;

    // Optimistic update
    setIsStarred(nextStarred);
    setStarCount((c) => Math.max(0, c + (nextStarred ? 1 : -1)));
    setIsStarring(true);

    try {
      const endpoint = nextStarred ? "like" : "unlike";
      const res = await axios.post(
        `${API_URL}api/v1/userDashboard/${endpoint}/${profileId}`,
        {},
        { headers: { accesstoken: token } }
      );
      if (typeof res.data?.data?.likes === "number") {
        setStarCount(res.data.data.likes);
      }
      if (typeof res.data?.data?.isStarred === "boolean") {
        setIsStarred(res.data.data.isStarred);
      }
    } catch (error) {
      setIsStarred(!nextStarred);
      setStarCount(prevCount);
      toast.error(
        error?.response?.data?.message || "Could not update star. Please try again."
      );
    } finally {
      setIsStarring(false);
    }
  };

  useEffect(() => {
    if (!showPrivateResumeModal && !showLoginModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowPrivateResumeModal(false);
        setShowLoginModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showPrivateResumeModal, showLoginModal]);

  const activeModal = showPrivateResumeModal
    ? {
        titleId: "private-resume-title",
        icon: <FaLock />,
        iconModifier: "profile-action-modal-icon--amber",
        title: "Resume Kept Private",
        text: "This user has kept their resume private. You can reach out directly via Contact if needed.",
        onClose: () => setShowPrivateResumeModal(false),
        secondaryAction: DashboardAdminData?.email
          ? {
              label: "Contact User",
              onClick: () => {
                setShowPrivateResumeModal(false);
                handleContactClick();
              },
            }
          : null,
        primaryAction: {
          label: "Got it",
          onClick: () => setShowPrivateResumeModal(false),
        },
      }
    : showLoginModal
    ? {
        titleId: "login-star-title",
        icon: <FaStar />,
        iconModifier: "profile-action-modal-icon--teal",
        title: "Login to Star Profile",
        text: "Please log in to your engineerHUB account to star profiles.",
        onClose: () => setShowLoginModal(false),
        secondaryAction: {
          label: "Cancel",
          onClick: () => setShowLoginModal(false),
        },
        primaryAction: {
          label: "Log in",
          onClick: () => {
            setShowLoginModal(false);
            navigate("/login");
          },
        },
      }
    : null;

  return (
    <>
      <div className="main-profile-with-follow-and-mail">
        <ProfileCardDoodleBg />

        <div className="profile-card-inner">
          <div className="img-share-div">
            {!DashboardAdminData ? (
              <div className="loader-main-div">
                <span className="loader-new-saif1"></span>
              </div>
            ) : DashboardAdminData?.image && !imageBroken ? (
              <img
                src={DashboardAdminData.image}
                className="g2-img"
                alt={fullName}
                onError={() => setImageBroken(true)}
              />
            ) : DashboardAdminData ? (
              <div className="g2-img-initials" aria-label={fullName}>
                {getInitials(fullName)}
              </div>
            ) : (
              <FaUserCircle className="g2-img" />
            )}

            {starCount > 0 && (
              <div
                className="profile-star-badge"
                title={`${starCount} ${
                  starCount === 1 ? "person" : "people"
                } starred this profile`}
                aria-label={`${starCount} profile stars`}
              >
                <FaStar className="profile-star-badge-icon" />
                <span>{starCount}</span>
              </div>
            )}
          </div>

          <div className="name-desc-div">
            <h3 className="g-3-text">{fullName}</h3>
            {subtitle ? (
              <p className="profile-card-subtitle">{subtitle}</p>
            ) : (
              <p className="profile-card-subtitle profile-card-subtitle--muted">
                engineerHUB Member
              </p>
            )}
          </div>

          {(collegeName || orgName) && (
            <div className="profile-card-meta-list">
              {collegeName && (
                <div className="icon-div">
                  <FaGraduationCap className="profile-meta-icon" />
                  <span className="profile-meta-text">{collegeName}</span>
                </div>
              )}
              {orgName && (
                <div className="icon-div">
                  <HiOutlineBuildingOffice2 className="profile-meta-icon" />
                  <span className="profile-meta-text">{orgName}</span>
                </div>
              )}
            </div>
          )}

          <div className="btn-siv-edit-post-share">
            <button
              type="button"
              onClick={handleStarClick}
              className={`profile-action-btn ${
                isStarred ? "btn-active" : "btn-default"
              }`}
              disabled={isStarring}
            >
              {isStarred ? (
                <FaStar className="action-btn-icon action-btn-icon--gold" />
              ) : (
                <FaRegStar className="action-btn-icon" />
              )}
              <span>{isStarred ? "Starred" : "Star"}</span>
            </button>

            <button
              type="button"
              onClick={handleContactClick}
              className="profile-action-btn btn-default"
            >
              <FiMail className="action-btn-icon" />
              <span>Contact</span>
            </button>
          </div>

          <div className="score-update-view">
            <div className="resume-bar-row">
              <div className="resume-bar-label">
                <FaFileAlt className="resume-bar-icon" />
                <span>Resume</span>
              </div>
              <button
                type="button"
                onClick={handleViewResume}
                className={`resume-bar-btn ${
                  isResumePublic ? "" : "resume-bar-btn--private"
                }`}
              >
                {isResumePublic ? (
                  <>
                    <span>View</span>
                    <FiExternalLink />
                  </>
                ) : (
                  <>
                    <FaLock />
                    <span>View</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="profile-action-modal-overlay"
            onClick={activeModal.onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby={activeModal.titleId}
          >
            <div
              className="profile-action-modal-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`profile-action-modal-icon ${activeModal.iconModifier}`}>
                {activeModal.icon}
              </div>
              <h4 id={activeModal.titleId} className="profile-action-modal-title">
                {activeModal.title}
              </h4>
              <p className="profile-action-modal-text">{activeModal.text}</p>
              <div className="profile-action-modal-actions">
                {activeModal.secondaryAction && (
                  <button
                    type="button"
                    className="modal-btn modal-btn--secondary"
                    onClick={activeModal.secondaryAction.onClick}
                  >
                    {activeModal.secondaryAction.label}
                  </button>
                )}
                <button
                  type="button"
                  className="modal-btn modal-btn--primary"
                  onClick={activeModal.primaryAction.onClick}
                >
                  {activeModal.primaryAction.label}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default ProfileWithFollowAndMail;
