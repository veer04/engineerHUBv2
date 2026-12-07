import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BASE_TOAST_OPTIONS = {
  position: "top-right",
  className: "joub-toast-chip",
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

/**
 * Show a top-right Joub Admin toast chip for success, warning, error, or info.
 */
export function showJoubToast(type, message, autoClose = 4500) {
  const fn = typeof toast[type] === "function" ? toast[type] : toast.info;
  return fn(message, {
    ...BASE_TOAST_OPTIONS,
    autoClose,
  });
}

/**
 * Start a loading toast chip in the top-right corner.
 */
export function startJoubLoadingToast(message) {
  return toast.loading(message, BASE_TOAST_OPTIONS);
}

/**
 * Resolve an active loading toast chip to success, warning, or error.
 */
export function resolveJoubToast(toastId, type, message, autoClose = 4500) {
  toast.update(toastId, {
    ...BASE_TOAST_OPTIONS,
    render: message,
    type,
    isLoading: false,
    autoClose,
    closeButton: true,
  });
}
