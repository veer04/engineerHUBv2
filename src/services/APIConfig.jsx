import axios from "axios";
import { API_URL, API_URLT } from "./APIUtils";
import decryptData from "../features/DeCrypt";
import getCookie, { getAccessToken } from "../features/getCookieValues";
import { set } from "react-hook-form";
import Cookies from "js-cookie";
import { getUserId, getUserRole } from "../features/User/UserDetails";
export const cancelToken = axios.CancelToken.source();
export const controller = new AbortController();

export const patchProfilePicture = (userId, file, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(`${API_URL}api/v1/role/profilePictureUpdate/${userId}`, file, config)
    .then((res) => {
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const deleteProfilePicture = (setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  const data = {
    image: "",
  };
  axios
    .patch(`${API_URL}api/v1/role/profilePictureDeleted`, data, config)
    .then((res) => {
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const patchCoverImage = (file, setResponse) => {
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/clubOrganisation/backgroundPosterUpdate`,
      file,
      config
    )
    .then((res) => {
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const patchCoverImageUsingLink = (link, setResponse) => {
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/clubOrganisation/backgroundPosterUpdateUsingLink`,
      {
        imagePoster: link,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        console.log(err);
        setResponse(err);
        return err;
      }
    });
};

export const patchResume = (userId, file, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(`${API_URL}api/v1/user/resumeUpdate`, file, config)
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        console.log(err);
        setResponse(err);
        return err;
      }
    });
};

///delete resume saif
export const deleteResume = (userId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
    signal: controller.signal,
  };

  axios
    .patch(
      `${API_URL}api/v1/user/resumeUpdate?isDeleted=true`,
      { userId },
      config
    )
    .then((res) => {
      console.log("Resume deleted successfully", res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("Request canceled");
        setResponse(err);
        return err;
      } else {
        console.log("Request failed", err);
        setResponse(err);
        return err;
      }
    });
};

export const patchStudentData = (userId, data, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/user/profileUpdate/${userId}`,
      {
        ...data,
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const patchAlumniData = (alumniId, data, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/alumni/profileUpdate/${alumniId}`,
      {
        ...data,
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};

export const patchClubData = (clubId, data, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/club/profileUpdate/${clubId}`,
      {
        ...data,
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};

export const patchOrganizationData = (organizationId, data, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/organization/profileUpdate/${organizationId}`,
      {
        ...data,
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};

export const updateUserDetails = (data, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/user/profileUpdate`,
      {
        ...data,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const addUserEducation = async (data) => {
  try {
    const updatedData = {
      ...data,
      startYear: new Date(data.startYear),
      endYear: new Date(data.endYear),
    };
    const config = {
      headers: {
        accessToken: getAccessToken(),
      },
    };
    const response = await axios.post(
      `${API_URL}api/v1/add/education`,
      updatedData,
      config
    );

    console.log(response.data, "API Response");
    return response.data.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled");
    } else {
      console.error("Request failed", error);
    }
    throw error; // Propagate error to caller
  }
};

//update user education
export const updateEducation = async (
  { educationId, user, body },
  setResponse
) => {
  const controller = new AbortController();
  const accessToken = getAccessToken();
  const config = {
    headers: {
      accessToken: accessToken,
    },
    signal: controller.signal,
  };

  try {
    const response = await axios.patch(
      `${API_URL}api/v1/update/education/${educationId}`,
      body,
      config
    );

    setResponse(response);
    return response;
  } catch (err) {
    if (axios.isCancel(err)) {
      console.log("Request canceled");
    } else {
      console.error("Error updating education details:", err);
    }
    setResponse(err);
    return err;
  }
};

//delete education
export const deleteEducation = async (_id, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
    signal: controller.signal,
  };

  try {
    const res = await axios.delete(
      `${API_URL}api/v1/delete/education/${_id}`,
      config
    );
    console.log(res);
    setResponse(res?.data);
  } catch (err) {
    console.log(err);
    if (axios.isCancel(err)) {
      console.log("Request canceled");
    } else {
      console.log("Request failed", err);
    }
    setResponse({
      success: false,
      message: err.message || "Something went wrong!",
    });
  }
};

export const addUserAchievement = async (data) => {
  try {
    const config = {
      headers: {
        accessToken: getAccessToken(),
      },
    };

    const response = await axios.post(
      `${API_URL}api/v1/add/achievement`,
      {
        ...data,
      },
      config
    );

    console.log(response.data, "Api Respones");
    return response.data.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled");
    } else {
      console.error("Request failed", error?.message);
    }
    throw error; // Propagate error to caller
  }
};

export const updateUserAchievement = async (
  { achievementId, body },
  setResponse
) => {
  const controller = new AbortController();
  const accessToken = getAccessToken();
  const config = {
    headers: {
      accessToken: accessToken,
    },
    signal: controller.signal,
  };

  try {
    const response = await axios.patch(
      `${API_URL}api/v1/update/achievement/${achievementId}`,
      body,
      config
    );

    setResponse(response);
    return response;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request Cancelled");
    } else {
      console.log("error updating experience details", error);
    }
    setResponse(error);
    return error;
  }
};

export const addUserCertification = async (data) => {
  try {
    const config = {
      headers: { accessToken: getAccessToken() },
    };

    const response = await axios.post(
      `${API_URL}api/v1/add/licence`,
      {
        ...data,
        issuedDate: new Date(data.issuedDate),
        issuedBy: data.issuedBy,
      },
      config
    );

    console.log(response.data, "API Response");
    return response.data.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled");
    } else {
      console.error("Request failed", error);
    }
    throw error; // Propagate error to caller
  }
};
export const updateUserCertification = async (
  { licenceId, body },
  setResponse
) => {
  const controller = new AbortController();
  const accessToken = getAccessToken();
  const config = {
    headers: {
      accessToken: accessToken,
    },
    signal: controller.signal,
  };

  try {
    const response = await axios.patch(
      `${API_URL}api/v1/update/licence/${licenceId}`,
      body,
      config
    );
    setResponse(response);
    return response;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled");
    } else {
      console.error("Error updating education details:", error);
    }
    setResponse(error);
    return error;
  }
};

export const deleteUserCertification = (_id, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .delete(`${API_URL}api/v1/delete/licence/${_id}`, config)
    .then((res) => {
      console.log(res);
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const deleteUserAchievement = (_id, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .delete(`${API_URL}api/v1/delete/achievement/${_id}`, config)
    .then((res) => {
      console.log(res);
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const deleteUserEducation = (_id, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .delete(`${API_URL}api/v1/delete/education/${_id}`, config)
    .then((res) => {
      console.log(res);
      setResponse(res?.data);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const addUserExperience = async (data) => {
  try {
    const config = {
      headers: {
        accessToken: getAccessToken(),
      },
    };
    const response = await axios.post(
      `${API_URL}api/v1/add/experience`,
      {
        ...data,
      },
      config
    );

    console.log(response.data, "API Response");
    return response.data.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled");
    } else {
      console.error("Request failed", error);
    }
    throw error; // Propagate error to caller
  }
};

export const deleteUserExperience = (_id, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .delete(`${API_URL}api/v1/delete/experience/${_id}`, config)
    .then((res) => {
      console.log(res, "hello");
      setResponse(res);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const updateUserExperience = async (
  { experienceId, body },
  setResponse
) => {
  const controller = new AbortController();
  const accessToken = getAccessToken();
  const config = {
    headers: {
      accessToken: accessToken,
    },
    signal: controller.signal,
  };

  try {
    const response = await axios.patch(
      `${API_URL}api/v1/update/experience/${experienceId}`,
      body,
      config
    );

    setResponse(response);
    return response;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request Cancelled");
    } else {
      console.log("error updating experience details", error);
    }
    setResponse(error);
    return error;
  }
};

export const addUserProject = async (data) => {
  try {
    const config = {
      headers: {
        accessToken: getAccessToken(),
      },
    };
    const response = await axios.post(
      `${API_URL}api/v1/add/projectDetails`,
      {
        ...data,
      },
      config
    );

    console.log(response.data, "API Response");
    return response.data.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled");
    } else {
      console.error("Request failed", error);
    }
    throw error;
  }
};

export const updateUserProject = async ({ projectId, body }, setResponse) => {
  const controller = new AbortController();
  const accessToken = getAccessToken();
  const config = {
    headers: {
      accessToken: accessToken,
    },
    signal: controller.signal,
  };

  try {
    const response = await axios.patch(
      `${API_URL}api/v1/update/projectDetails/${projectId}`,
      body,
      config
    );

    setResponse(response);
    return response;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled");
    } else {
      console.error("Error updating education details:", error);
    }
    setResponse(error);
    return error;
  }
};

export const deleteUserProject = (_id, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .delete(`${API_URL}api/v1/delete/projectDetails/${_id}`, config)
    .then((res) => {
      console.log(res, "res");
      setResponse(res?.data);
    })
    .catch((err) => {
      console.log(err);
      setResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const updateOrganizationDetails = (data, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/clubOrganization/profileUpdate`,
      {
        ...data,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};

export const updateClubDetails = (data, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/clubOrganization/profileUpdate`,
      {
        ...data,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};

export const followOrganization = (organizationId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/follow/Organization/${organizationId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};

export const unFollowOrganization = (organizationId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/unFollow/Organization/${organizationId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};
export const followClub = (clubId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/follow/Club/${clubId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      setResponse(res);
      return res;
    })
    .catch((err) => {
      console.log(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err.response);
        return err;
      } else {
        console.log("req performed");
        setResponse(err.response);
        return err;
      }
    });
};

export const unFollowClub = (clubId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/unFollow/Club/${clubId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      console.log(res);
      setResponse(res);
      return res;
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err);
        return err;
      } else {
        console.log("req performed");
        setResponse(err);
        console.log(err);
        return err;
      }
    });
};

export const addClubMember = (formData, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .post(`${API_URL}api/v1/club/addMember`, formData, config)
    .then((res) => {
      console.log(res);
      const data = res.data.data;
      setResponse(res);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getClubProfileById = (
  setClubProfile,
  clubId,
  setFetchResponse
) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getClubProfileWithId/${clubId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setClubProfile(data);
      setFetchResponse(res);
    })
    .catch((err) => {
      setFetchResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getClubProfileByIdPrivateMode = (
  setClubProfile,
  clubId,
  setFetchResponse
) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .get(`${API_URL}api/v1/getClubWithIdWithPrivateMode/${clubId}`, config)
    .then((res) => {
      const data = res.data.data;
      setClubProfile(data);
      setFetchResponse(res);
    })
    .catch((err) => {
      setFetchResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getOrganizationProfileById = (
  setOrganizationProfile,
  organizationId,
  setFetchResponse
) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getOrganizationWithId/${organizationId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setOrganizationProfile(data);
      setFetchResponse(res);
    })
    .catch((err) => {
      setFetchResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getOrganizationProfileByIdPrivateMode = (
  setOrganizationProfile,
  organizationId,
  setFetchResponse
) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .get(
      `${API_URL}api/v1/getOrganizationWithIdWithPrivateMode/${organizationId}`,
      config
    )
    .then((res) => {
      const data = res.data.data;
      setOrganizationProfile(data);
      setFetchResponse(res);
    })
    .catch((err) => {
      setFetchResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProfileByRoleAndId = (setProfile, _id, role) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getAllProfileWithId/${role}/${_id}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setProfile(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAlumniProfileById = (setAlumniProfile, alumniId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getAlumniWithId/${alumniId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAlumniProfile(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getHiringData = (setHiring) => {
  const controller = new AbortController();
  axios
    // .get(`${API_URL}api/v1/hiring/`, {
    .post(`${API_URL}api/v1/getHiring/`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setHiring(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const trackHiringRedirectClick = (hiringId) => {
  if (!hiringId) return Promise.resolve();
  const token = getAccessToken();
  const userId = getUserId();
  const url = `${API_URL}api/v1/hiring/click/${hiringId}`;
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { accesstoken: token } : {}),
  };
  const body = JSON.stringify(userId ? { userId } : {});

  if (typeof fetch === "function") {
    return fetch(url, {
      method: "POST",
      headers,
      body,
      keepalive: true,
    }).catch((err) => console.error("Error tracking click", err));
  }

  return axios
    .post(url, userId ? { userId } : {}, token ? { headers: { accesstoken: token } } : undefined)
    .catch((err) => console.error("Error tracking click", err));
};

export const getHiringDataById = (setHiring, hiringId) => {
  const userId = getUserId();
  const token = getAccessToken();
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/hiring/${hiringId}/${userId}`, {
      headers: token ? { accesstoken: token } : undefined,
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setHiring(data);
    })
    .catch((err) => {
      setHiring(err.response.data);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllJobs2 = (setJobs) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType/Job`, {
      // .post(`${API_URL}api/v1/getHiringByOpportunityType/Job`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setJobs(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getJobs = (setJobs, pageNo, limit) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType/`, {
      params: {
        opportunityType: "Job",
        pageNo: pageNo,
        limit: limit,
      },
    })
    .then((res) => {
      setJobs(res);
    })
    .catch((err) => {
      setJobs(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getInternships = (setInternships, pageNo, limit) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType/`, {
      params: {
        opportunityType: "Internship",
        pageNo: pageNo,
        limit: limit,
      },
    })
    .then((res) => {
      setInternships(res);
    })
    .catch((err) => {
      setInternships(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllEvents = (setEvents, pageNo, limit) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType/`, {
      params: {
        opportunityType: "Event",
        pageNo: pageNo,
        limit: limit,
      },
    })
    .then((res) => {
      setEvents(res);
    })
    .catch((err) => {
      setEvents(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getJobsByOrganisationId = (organisationId, setJobs) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType`, {
      params: {
        opportunityType: "Job",
        pageNo: 1,
        limit: 1000,
        _id: organisationId,
      },
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setJobs(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getJobsByOrganisationIdPrivateMode = (setJobs, pageNo = 1, limit = 15, setPaginationInfo) => {
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
    params: { pageNo, limit },
  };
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityTypePrivateMode/Job`, config)
    .then((res) => {
      const data = res.data.data || [];
      setJobs(data);
      if (setPaginationInfo) {
        setPaginationInfo({
          pageSize: res.data.pageSize || 0,
          hasMore: pageNo * limit < (res.data.pageSize || 0),
        });
      }
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("getJobsByOrganisationIdPrivateMode: request cancelled");
      } else {
        console.error("getJobsByOrganisationIdPrivateMode: API error", {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
          headers: config.headers
        });
        setJobs([]);
        if (setPaginationInfo) {
          setPaginationInfo({ pageSize: 0, hasMore: false });
        }
      }
    });
};
export const getInternshipsByOrganisationId = (
  organisationId,
  setInternships
) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType`, {
      params: {
        opportunityType: "Internship",
        pageNo: 1,
        limit: 1000,
        _id: organisationId,
      },
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setInternships(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getInternshipsByOrganisationIdPrivateMode = (setInternships, pageNo = 1, limit = 15, setPaginationInfo) => {
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
    params: { pageNo, limit },
  };
  axios
    .get(
      `${API_URL}api/v1/getHiringByOpportunityTypePrivateMode/Internship`,
      config
    )
    .then((res) => {
      const data = res.data.data || [];
      setInternships(data);
      if (setPaginationInfo) {
        setPaginationInfo({
          pageSize: res.data.pageSize || 0,
          hasMore: pageNo * limit < (res.data.pageSize || 0),
        });
      }
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("getInternshipsByOrganisationIdPrivateMode: request cancelled");
      } else {
        console.error("getInternshipsByOrganisationIdPrivateMode: API error", {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
          headers: config.headers
        });
        setInternships([]);
        if (setPaginationInfo) {
          setPaginationInfo({ pageSize: 0, hasMore: false });
        }
      }
    });
};
export const getEventsByOrganisationId = (organisationId, setEvents) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType`, {
      params: {
        opportunityType: "Event",
        pageNo: 1,
        limit: 1000,
        _id: organisationId,
      },
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setEvents(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getEventsByOrganisationIdPrivateMode = (setEvents, pageNo = 1, limit = 15, setPaginationInfo) => {
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
    params: { pageNo, limit },
  };
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityTypePrivateMode/Event`, config)
    .then((res) => {
      const data = res.data.data;
      setEvents(data);
      if (setPaginationInfo) {
        setPaginationInfo({
          pageSize: res.data.pageSize || 0,
          hasMore: pageNo * limit < (res.data.pageSize || 0),
        });
      }
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("getEventsByOrganisationIdPrivateMode: request cancelled");
      } else {
        console.error("getEventsByOrganisationIdPrivateMode: API error", {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
          headers: config.headers
        });
        setEvents([]);
        if (setPaginationInfo) {
          setPaginationInfo({ pageSize: 0, hasMore: false });
        }
      }
    });
};
export const getProjectsByOrganisationId = (organisationId, setProjects) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/projectHiring/${organisationId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setProjects(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProjectsByOrganisationIdPrivateMode = (setProjects) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .get(`${API_URL}api/v1/projectHiringPrivateMode`, config)
    .then((res) => {
      const data = res.data.data;
      setProjects(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("getProjectsByOrganisationIdPrivateMode: request cancelled");
      } else {
        console.error("getProjectsByOrganisationIdPrivateMode: API error", {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
          headers: config.headers
        });
        setProjects([]);
      }
    });
};

export const getAllInternships = (setInterns) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType/Internship`, {
      // .post(`${API_URL}api/v1/getHiringByOpportunityType/Job`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setInterns(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllEvents2 = (setEvents) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getHiringByOpportunityType/Event`, {
      // .post(`${API_URL}api/v1/getHiringByOpportunityType/Job`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setEvents(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllJobs = (setJobs) => {
  const controller = new AbortController();
  axios
    // .get(`${API_URL}api/v1/hiring/`, {
    .post(`${API_URL}api/v1/getHiring/`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data.filter((res) => res.opportunityType === "Job");
      setJobs(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProjectData = (setProject) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/projectHiring/`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setProject(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProjectDataById = (setProject, projectId) => {
  let userId = "";
  const role = getUserRole();
  if (!!role) {
    if (role === "User" || role === "Alumni") {
      userId = getUserId();
    }
  }
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/projectHiringById/${projectId}/${userId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setProject(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getUserProfileById = (
  setUserProfile,
  userId,
  setFetchResponse
) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/user-public-profile/${userId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      // console.log(data)
      setUserProfile(data);
      setFetchResponse(res);
    })
    .catch((err) => {
      // setFetchResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getUserProfileByIdPrivate = (
  setUserProfile,
  token,
  setFetchResponse
) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: token,
    },
  };
  axios
    .get(`${API_URL}api/v1/getUserWithId`, config, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      // console.log(data)
      setUserProfile(data);
      setFetchResponse(res);
    })
    .catch((err) => {
      // setFetchResponse(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllCountries = (setAllCountries) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getCountries`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAllCountries(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getStatesByCountry = (setStatesByCountry, countryCode) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getStates/${countryCode}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setStatesByCountry(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getCitiesByState = (setCitiesByState, countryCode, stateCode) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getCities/${countryCode}/${stateCode}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setCitiesByState(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllBranches = (setAllBranches) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/branch`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAllBranches(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};
export const getAllEngBranches = (setAllEngBranches) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/branch`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAllEngBranches(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getCampusPageSearchResult = (setResult, params) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/searchData/${params}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setResult(res);
    })
    .catch((err) => {
      setResult(err.response);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllCampuses = (setAllCampuses) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/campus`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAllCampuses(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllClub = (setAllClubs) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/clubs`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAllClubs(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getTrendingCampuses = (setTrendingCampuses) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/trendingCampus`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setTrendingCampuses(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getCampusAlumniAndClub = (setResult, campusId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/campusWithAlumniClubs/${campusId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setResult(res);
    })
    .catch((err) => {
      setResult(err.response);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getBestAlumni = (setBestAlumni) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/allAlumni`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setBestAlumni(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getTrendingAlumni = (setTrendingAlumni) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/trendingAlma`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setTrendingAlumni(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};
export const getTrendingAlumni2 = (setTrendingAlumni) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/trendingAlumni`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setTrendingAlumni(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getCampusAlumni = (setAlumni, collegeId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getAlumniInCampus/${collegeId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAlumni(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAlumniById = (setAlmaData, almaId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getAlumniWithId/${almaId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setAlmaData(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getDomains = (setDomainData) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/domainData`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setDomainData(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProjectCategories = (setProjectCategories) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/projectHiring/all/category`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setProjectCategories(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProjects = (setDomainData, id) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/domainWiseProject/${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setDomainData(res);
    })
    .catch((err) => {
      setDomainData(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProjectTags = (setTags, id) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/alltags/${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setTags(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getProjectById = (setProject, id) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/project/${id}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setProject(res);
    })
    .catch((err) => {
      setProject(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

// export const getBlogs = (setBlogs, id, page = 1, limit = 10) => {
//   const controller = new AbortController();
//   axios
//     .get(
//       `${API_URL}api/v1/domainWiseBlog/${encodeURIComponent(
//         id
//       )}?page=${page}&limit=${limit}`,
//       {
//         signal: controller.signal,
//       }
//     )
//     .then((res) => {
//       setBlogs(res);
//     })
//     .catch((err) => {
//       console.log(err, "err");
//       setBlogs(err);
//       if (axios.isCancel(err)) {
//         console.log("req cancel");
//       } else {
//         console.log("req performed");
//       }
//     });
// };

export const getBlogs = (setBlogs, id, page = 1, limit = 10) => {
  const controller = new AbortController();
  axios
    .get(
      `${API_URL}api/v1/domainWiseBlog?domainName=${encodeURIComponent(
        id
      )}&page=${page}&limit=${limit}`,
      {
        signal: controller.signal,
      }
    )
    .then((res) => {
      console.log(res, "res");
      setBlogs(res.data);
    })
    .catch((err) => {
      console.log(err, "err");
      setBlogs(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getGeneralBlogs = (setBlogs, id, page = 1, limit = 10) => {
  const controller = new AbortController();
  axios
    .get(
      `${API_URL}api/v1/domainWiseBlog?domainName=General&page=${page}&limit=${limit}`,
      {
        signal: controller.signal,
      }
    )
    .then((res) => {
      setBlogs(res.data);
    })
    .catch((err) => {
      console.log(err, "err");
      setBlogs(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

{/* Random notes  */}
export const getRandomNotes = (setNotes) => {
  const controller = new AbortController();

  axios
    .get(`${API_URL}api/v1/randomNotes`, {
      signal: controller.signal,
    })
    .then((res) => {
      setNotes(res.data.data); // extracting only the notes array
    })
    .catch((err) => {
      console.log("Error fetching random notes:", err);
      setNotes([]);
      if (axios.isCancel(err)) {
        console.log("Request cancelled");
      }
    });

  return controller; // optional, in case you want to cancel later
};


export const getBlogById = (setBlog, id) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/blog/${id}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setBlog(res);
    })
    .catch((err) => {
      setBlog(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

// export const getAllEvents = (setEvents) => {
//   const controller = new AbortController();
//   axios
//     .get(`${API_URL}api/v1/event`, {
//       signal: controller.signal,
//     })
//     .then((res) => {
//       const data = res.data.data;
//       setEvents(data);
//     })
//     .catch((err) => {
//       if (axios.isCancel(err)) {
//         console.log("req cancel");
//       } else {
//         console.log("req performed");
//       }
//     });
// };

export const getFeaturedEvents = (setFeaturedEvents) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/featuredEvent`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setFeaturedEvents(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getEvents = (setEvents, id) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/eventDomainWise/${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setEvents(res);
    })
    .catch((err) => {
      setEvents(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getEventById = (setEvent, eventId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/event/${eventId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setEvent(res);
    })
    .catch((err) => {
      setEvent(err);
      if (axios.isCancel(err)) {
        // console.log("req cancel");
      } else {
        // console.log("req performed");
      }
    });
};

export const getParticularEventDetails = (setEvent, eventId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/event/${eventId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setEvent(res);
    })
    .catch((err) => {
      setEvent(err.response);
      if (axios.isCancel(err)) {
        // console.log("req cancel");
      } else {
        // console.log("req performed");
      }
    });
};

export const getEventByMode = (setEvents, mode) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getEventWithEventModeType/${mode}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      // console.log(data, "eventsdata");
      setEvents(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        // console.log("req cancel");
      } else {
        // console.log("req performed");
      }
    });
};

export const getEventByType = (setEvents, type) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/eventTypeWiseEvents/${type}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setEvents(res);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getEventByTypeEventHiring = (setEvents) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/eventTypeWiseEvents/eventHiring`, {
      signal: controller.signal,
    })
    .then((res) => {
      setEvents(res?.data?.data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getReviews = (setReviews) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getReview`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setReviews(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getCampusById = (setCampus, collegeId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/campus/${collegeId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      setCampus(res);
    })
    .catch((err) => {
      setCampus(err.response);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getClubsByType = (setClubs, clubType, collegeId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/club/${clubType}/${collegeId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setClubs(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getClubById = (setClub, clubId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/club/${clubId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setClub(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const uploadNewPost = (formData, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .post(`${API_URL}api/v1/club/addPost`, formData, config)
    .then((res) => {
      const data = res.data.data;
      setResponse(res);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getAllPosts = (setPosts, clubId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/club/post/${clubId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setPosts(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getPostById = (setPost, postId) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/club/posts/individualPost/${postId}`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setPost(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getPostByIdPrivateMode = (setPost, postId) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .get(`${API_URL}api/v1/getIndividualPostInPrivateMode/${postId}`, config)
    .then((res) => {
      setPost(res);
    })
    .catch((err) => {
      setPost(err.response);
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const likePost = (postId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/club/likePost/${postId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      setResponse(res);
      return res;
    })
    .catch((err) => {
      console.log(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err.response);
        return err;
      } else {
        console.log("req performed");
        setResponse(err.response);
        return err;
      }
    });
};

export const unLikePost = (postId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/club/likeBackPost/${postId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      setResponse(res);
      return res;
    })
    .catch((err) => {
      console.log(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err.response);
        return err;
      } else {
        console.log("req performed");
        setResponse(err.response);
        return err;
      }
    });
};

export const savePost = (postId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/club/savePost/${postId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      setResponse(res);
      return res;
    })
    .catch((err) => {
      console.log(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err.response);
        return err;
      } else {
        console.log("req performed");
        setResponse(err.response);
        return err;
      }
    });
};

export const unSavePost = (postId, setResponse) => {
  const controller = new AbortController();
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  axios
    .patch(
      `${API_URL}api/v1/club/unSavePost/${postId}`,
      {
        signal: controller.signal,
      },
      config
    )
    .then((res) => {
      setResponse(res);
      return res;
    })
    .catch((err) => {
      console.log(err);
      if (axios.isCancel(err)) {
        console.log("req cancel");
        setResponse(err.response);
        return err;
      } else {
        console.log("req performed");
        setResponse(err.response);
        return err;
      }
    });
};

export const getTrendingClubs = (setTrendingClubs) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getAllTrendingClubs`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setTrendingClubs(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getTrendingActivities = (setTrendingActivities) => {
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/getAllTrendingActivitiesPostsWithCampus`, {
      signal: controller.signal,
    })
    .then((res) => {
      const data = res.data.data;
      setTrendingActivities(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};

export const getTrendingActivitiesInPrivateMode = (setTrendingActivities) => {
  const config = {
    headers: {
      accessToken: getAccessToken(),
    },
  };
  const controller = new AbortController();
  axios
    .get(`${API_URL}api/v1/trendingActivitiesInPrivateMode`, config)
    .then((res) => {
      const data = res.data.data;
      setTrendingActivities(data);
    })
    .catch((err) => {
      if (axios.isCancel(err)) {
        console.log("req cancel");
      } else {
        console.log("req performed");
      }
    });
};
