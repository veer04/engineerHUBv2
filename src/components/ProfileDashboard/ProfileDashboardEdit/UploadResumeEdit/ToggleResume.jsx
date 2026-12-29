import React from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import "./toggleswitch.css";
import { toast, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { toggleResume } from "../../../../store/slices/resumeToggleSlice";
import { API_URL } from "../../../../services/APIUtils";
import { getAccessToken } from "../../../../features/getCookieValues";

const ToggleSwitch = () => {
  const dispatch = useDispatch();
  const isChecked = useSelector((state) => state.resumeToggle.isVisible);

  const handleToggle = async () => {
    const nextVisible = !isChecked;
    dispatch(toggleResume({ isVisible: nextVisible }));

    const token = getAccessToken();
    if (token) {
      try {
        await axios.patch(
          `${API_URL}api/v1/userDashboard/resume-visibility`,
          { isResumePublic: nextVisible },
          { headers: { accesstoken: token } }
        );
      } catch (err) {
        console.error("Failed to persist resume visibility:", err);
      }
    }

    toast(nextVisible ? "🥳 Resume Visible To All!" : "🔒 Resume Kept Private!", {
      position: "top-right",
      autoClose: 4000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
      transition: Bounce,
    });
  };

  return (
    <label className="switch">
      <input type="checkbox" checked={isChecked} onChange={handleToggle} />
      <div className="slider round"></div>
    </label>
  );
};

export default ToggleSwitch;
