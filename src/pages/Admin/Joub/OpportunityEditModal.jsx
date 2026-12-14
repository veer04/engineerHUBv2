import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaTimes } from "react-icons/fa";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
import { showJoubToast } from "./joubToast";
import { getIstDateInputValue, getTodayIstIso } from "./joubDateUtils";

export const isListingFresher = (item) =>
  Boolean(item?.isForFreshers) && Number(item?.minExperience || 0) === 0;

/**
 * Shared Edit Opportunity modal used by both Preview Queue and Live Opportunities.
 */
export default function OpportunityEditModal({
  item,
  endpointPrefix = "preview",
  modalTitle = "Edit Opportunity Data",
  onClose,
  onSaved,
}) {
  const [editTitle, setEditTitle] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editType, setEditType] = useState("Job");
  const [editLocation, setEditLocation] = useState("WFH");
  const [editCity, setEditCity] = useState("");
  const [editMode, setEditMode] = useState("Full Time");
  const [editMinExp, setEditMinExp] = useState(0);
  const [editMaxExp, setEditMaxExp] = useState(0);
  const [editIsFresher, setEditIsFresher] = useState(false);
  const [editSalaryText, setEditSalaryText] = useState("");
  const [editSkills, setEditSkills] = useState("");
  const [editApplyLink, setEditApplyLink] = useState("");
  const [editExpiryDate, setEditExpiryDate] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!item) return;
    setEditTitle(item.opportunityName || "");
    setEditCompany(item.organisationName || "");
    setEditType(item.opportunityType || "Job");
    setEditLocation(item.opportunityLocation || "WFH");
    setEditCity(item.city || "");
    setEditMode(item.opportunityMode || "Full Time");
    setEditMinExp(item.minExperience ?? 0);
    setEditMaxExp(item.maxExperience ?? 0);
    setEditIsFresher(isListingFresher(item));
    setEditSalaryText(item.salaryDisclosure || "");
    setEditSkills(
      Array.isArray(item.skillsRequired)
        ? item.skillsRequired.join(", ")
        : item.skillsRequired || ""
    );
    setEditApplyLink(item.applyLink || "");
    setEditExpiryDate(getIstDateInputValue(item.applicationEndTime, 14));
    setEditDescription(item.description || "");
    setSaving(false);
  }, [item]);

  if (!item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const skillsArray = editSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const numericMin = Math.min(15, Math.max(0, Number(editMinExp) || 0));
    const numericMax = Math.min(15, Math.max(numericMin, Number(editMaxExp) || 0));
    const effectiveFresher = numericMin === 0 ? Boolean(editIsFresher) : false;

    const payload = {
      opportunityName: editTitle.trim(),
      organisationName: editCompany.trim(),
      opportunityType: editType,
      opportunityLocation: editLocation,
      city: editCity.trim(),
      opportunityMode: editMode,
      minExperience: numericMin,
      maxExperience: numericMax,
      isForFreshers: effectiveFresher,
      salaryDisclosure: editSalaryText.trim() || "Not Disclosed",
      skillsRequired: skillsArray,
      applyLink: editApplyLink.trim(),
      applicationEndTime: editExpiryDate || getIstDateInputValue(null, 14),
      description: editDescription.trim(),
    };

    setSaving(true);
    try {
      const token = getAccessToken();
      const res = await axios.put(
        `${API_URL}api/v1/joub/${endpointPrefix}/${item._id}`,
        payload,
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );

      const savedDoc = res.data?.data || {
        ...item,
        ...payload,
      };

      showJoubToast(
        "success",
        `Updated "${savedDoc.opportunityName}" successfully.`,
        4000
      );
      if (onSaved) onSaved(savedDoc);
      if (onClose) onClose();
    } catch (err) {
      setSaving(false);
      showJoubToast(
        err.response?.status && err.response.status < 500 ? "warning" : "error",
        err.response?.data?.message || "Failed to save opportunity edits."
      );
    }
  };

  return (
    <div className="joub-modal-overlay">
      <div className="joub-modal inspect-modal">
        <div className="joub-modal-header">
          <h3>{modalTitle}</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="joub-modal-body">
            <div className="form-input-grid">
              <div className="form-input-group">
                <label>Opportunity Title *</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-input-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                  required
                />
              </div>

              <div className="form-input-group">
                <label>Opportunity Type *</label>
                <select
                  value={editType}
                  onChange={(e) => setEditType(e.target.value)}
                >
                  <option value="Job">Job</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div className="form-input-group">
                <label>Work Location *</label>
                <select
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                >
                  <option value="WFH">Work From Home (WFH)</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-Site">On-Site</option>
                </select>
              </div>

              <div className="form-input-group">
                <label>City (Optional)</label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder="e.g. Bangalore, Hyderabad"
                />
              </div>

              <div className="form-input-group">
                <label>Work Mode *</label>
                <select
                  value={editMode}
                  onChange={(e) => setEditMode(e.target.value)}
                >
                  <option value="Full Time">Full Time</option>
                  <option value="Part Time">Part Time</option>
                </select>
              </div>

              <div className="form-input-group">
                <label>Salary / Stipend Disclosure</label>
                <input
                  type="text"
                  value={editSalaryText}
                  onChange={(e) => setEditSalaryText(e.target.value)}
                  placeholder="e.g. 12-18 LPA or ₹ 40,000/month"
                />
              </div>

              <div className="form-input-group">
                <label>Experience (Years)</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    placeholder="Min"
                    value={editMinExp}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === "") {
                        setEditMinExp("");
                        setEditIsFresher(Number(editMaxExp || 0) <= 1);
                        return;
                      }
                      const clamped = Math.min(15, Math.max(0, Number(raw) || 0));
                      setEditMinExp(String(clamped));
                      const maxNum = Number(editMaxExp || 0);
                      setEditIsFresher(clamped === 0 && maxNum <= 1);
                    }}
                    style={{ width: "50%" }}
                  />
                  <input
                    type="number"
                    min="0"
                    max="15"
                    placeholder="Max"
                    value={editMaxExp}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === "") {
                        setEditMaxExp("");
                        setEditIsFresher(Number(editMinExp || 0) === 0);
                        return;
                      }
                      const clamped = Math.min(15, Math.max(0, Number(raw) || 0));
                      setEditMaxExp(String(clamped));
                      const minNum = Number(editMinExp || 0);
                      setEditIsFresher(minNum === 0 && clamped <= 1);
                    }}
                    style={{ width: "50%" }}
                  />
                </div>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    marginTop: "0.45rem",
                    fontSize: "0.82rem",
                    fontWeight: 500,
                    color: Number(editMinExp || 0) > 0 ? "#94a3b8" : "#334155",
                    cursor: Number(editMinExp || 0) > 0 ? "not-allowed" : "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Number(editMinExp || 0) === 0 && Boolean(editIsFresher)}
                    disabled={Number(editMinExp || 0) > 0}
                    onChange={(e) => setEditIsFresher(e.target.checked)}
                    style={{ width: "auto", margin: 0 }}
                  />
                  Freshers Eligible
                </label>
              </div>

              <div className="form-input-group file-field">
                <label>Expiry / Application End Date (Default: 2 Weeks) *</label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                  <input
                    type="date"
                    value={editExpiryDate}
                    min={
                      editExpiryDate && editExpiryDate < getTodayIstIso()
                        ? editExpiryDate
                        : getTodayIstIso()
                    }
                    onChange={(e) => setEditExpiryDate(e.target.value)}
                    required
                    style={{ maxWidth: "240px" }}
                  />
                  <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                    Defaults to 2 weeks from today (IST) and reflects on the career page job card.
                  </span>
                </div>
              </div>

              <div className="form-input-group file-field">
                <label>Skills Required (comma-separated) *</label>
                <input
                  type="text"
                  value={editSkills}
                  onChange={(e) => setEditSkills(e.target.value)}
                  placeholder="React, Node.js, Python, AWS"
                  required
                />
              </div>

              <div className="form-input-group file-field">
                <label>Direct Application URL (Apply Link) *</label>
                <input
                  type="url"
                  value={editApplyLink}
                  onChange={(e) => setEditApplyLink(e.target.value)}
                  placeholder="https://company.com/apply/..."
                  required
                />
              </div>

              <div className="form-input-group file-field">
                <label>Complete Job Description *</label>
                <textarea
                  rows="6"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  required
                  style={{
                    padding: "0.75rem",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "0.95rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                  }}
                />
              </div>
            </div>
          </div>

          <div className="joub-modal-footer">
            <button
              type="button"
              className="submit-action-btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-action-btn btn-primary"
              disabled={saving}
            >
              Save Corrections
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
