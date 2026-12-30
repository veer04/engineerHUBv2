import React, { useState, useRef, useEffect, useCallback } from "react";
import "./youractivitysection.css";
import { GoStopwatch } from "react-icons/go";
import JobCardForCompany from "../RecommendedSection/JobCardForCompany";
import { AiOutlineLeft, AiOutlineRight } from "react-icons/ai";
import StreakCard from "./StreakCard/StreakCard";
import { getUserRole } from "../../../features/User/UserDetails";

const YourActivitySection = ({
  streakData,
  jobData,
  internshipData,
  postData,
  isUserView = false,
  userId = null,
  profileRole = null,
}) => {
  const effectiveRole = profileRole || (isUserView ? "" : getUserRole());
  const isAlumni = effectiveRole === "Alumni";

  const limitedJobData = Array.isArray(jobData) ? jobData.slice(0, 100) : [];
  const limitedInternshipData = Array.isArray(internshipData)
    ? internshipData.slice(0, 100)
    : [];

  const hasHostedJobs = isAlumni && limitedJobData.length > 0;
  const hasHostedInternships = isAlumni && limitedInternshipData.length > 0;

  const tabs = [
    { key: "Streak", label: "Streak" },
    ...(hasHostedJobs
      ? [{ key: "Jobs", label: "Jobs", count: limitedJobData.length }]
      : []),
    ...(hasHostedInternships
      ? [
          {
            key: "Internships",
            label: "Internships",
            count: limitedInternshipData.length,
          },
        ]
      : []),
  ];

  const [actionButton, setActionButton] = useState("Streak");
  const [activeSlide, setActiveSlide] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollContainerRef = useRef(null);

  // Fall back to Streak if active tab disappears on profile switch or empty hosted items
  useEffect(() => {
    const stillValid = tabs.some((tab) => tab.key === actionButton);
    if (!stillValid) {
      setActionButton("Streak");
    }
  }, [actionButton, hasHostedJobs, hasHostedInternships, userId]);

  const activeItems =
    actionButton === "Jobs"
      ? limitedJobData
      : actionButton === "Internships"
      ? limitedInternshipData
      : [];

  const updateSliderState = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      setActiveSlide(0);
      return;
    }

    const { scrollLeft, clientWidth, scrollWidth } = container;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);

    const children = container.children;
    if (children.length > 0) {
      const cardStep = children[0].getBoundingClientRect().width + 12;
      if (cardStep > 0) {
        const idx = Math.min(
          activeItems.length - 1,
          Math.max(0, Math.round(scrollLeft / cardStep))
        );
        setActiveSlide(idx);
      }
    }
  }, [activeItems.length]);

  useEffect(() => {
    setActiveSlide(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0 });
    }
    const rafId = requestAnimationFrame(updateSliderState);
    window.addEventListener("resize", updateSliderState);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateSliderState);
    };
  }, [actionButton, activeItems.length, updateSliderState]);

  const slideBy = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const step = Math.max(260, Math.round(container.clientWidth * 0.85));
    container.scrollBy({
      left: direction * step,
      behavior: "smooth",
    });
  };

  const slideToIndex = (idx) => {
    const container = scrollContainerRef.current;
    if (!container || !container.children[idx]) return;
    container.scrollTo({
      left: container.children[idx].offsetLeft,
      behavior: "smooth",
    });
  };

  const hasMultipleTabs = tabs.length > 1;

  return (
    <section className="your-activity-section-main">
      <div
        className={`activity-header-row ${
          hasMultipleTabs ? "has-multiple-tabs" : ""
        }`}
      >
        <div className="activity-title-group">
          <span className="activity-title-icon" aria-hidden="true">
            <GoStopwatch size={17} />
          </span>
          <div>
            <h3 className="activity-heading">
              {isUserView ? "Activities" : "Your Activities"}
            </h3>
          </div>
        </div>

        <div className="activity-tabs-strip" role="tablist" aria-label="Activity sections">
          {tabs.map((tab) => {
            const isActive = actionButton === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActionButton(tab.key)}
                className={`activity-tab-pill ${isActive ? "is-active" : ""}`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span className="activity-tab-count">{tab.count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {actionButton === "Streak" && (
        <div className="activity-panel-body">
          <StreakCard
            streakData={streakData}
            userId={isUserView ? userId : null}
            isOwnProfile={!isUserView}
          />
        </div>
      )}

      {(actionButton === "Jobs" || actionButton === "Internships") &&
        activeItems.length > 0 && (
          <div className="activity-panel-body">
            <div className="activity-slider-shell">
              {canScrollLeft && (
                <button
                  type="button"
                  className="activity-slider-arrow left"
                  onClick={() => slideBy(-1)}
                  aria-label="Previous opportunities"
                >
                  <AiOutlineLeft size={16} />
                </button>
              )}

              <div
                className="activity-slider-track carousel-grid"
                ref={scrollContainerRef}
                onScroll={updateSliderState}
              >
                <JobCardForCompany data={activeItems} adminView={!isUserView} />
              </div>

              {canScrollRight && (
                <button
                  type="button"
                  className="activity-slider-arrow right"
                  onClick={() => slideBy(1)}
                  aria-label="Next opportunities"
                >
                  <AiOutlineRight size={16} />
                </button>
              )}
            </div>

            {activeItems.length > 1 && (
              <div className="activity-slider-mobile-bar">
                <button
                  type="button"
                  className="activity-mobile-nav-btn"
                  onClick={() => slideBy(-1)}
                  disabled={!canScrollLeft}
                  aria-label="Slide left"
                >
                  <AiOutlineLeft size={14} />
                </button>

                <div className="activity-slider-dots" aria-label="Slide indicators">
                  {activeItems.slice(0, 8).map((item, idx) => (
                    <button
                      key={item._id || idx}
                      type="button"
                      className={`activity-slider-dot ${
                        activeSlide === idx ? "is-active" : ""
                      }`}
                      onClick={() => slideToIndex(idx)}
                      aria-label={`View item ${idx + 1}`}
                    />
                  ))}
                  {activeItems.length > 8 && (
                    <span className="activity-slider-counter">
                      {activeSlide + 1}/{activeItems.length}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="activity-mobile-nav-btn"
                  onClick={() => slideBy(1)}
                  disabled={!canScrollRight}
                  aria-label="Slide right"
                >
                  <AiOutlineRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}
    </section>
  );
};

export default YourActivitySection;
