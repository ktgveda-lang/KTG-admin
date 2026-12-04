import axios from "axios";
import { beginBusy, endBusy } from "./busy";


if (!axios.__busyGuard) {
  axios.__busyGuard = true;
  axios.interceptors.request.use(
    (config) => {
      if (String(config.method || "get").toLowerCase() !== "get") {
        config.__busy = true;
        beginBusy();
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
  axios.interceptors.response.use(
    (response) => {
      if (response.config?.__busy) endBusy();
      return response;
    },
    (error) => {
      if (error?.config?.__busy) endBusy();
      return Promise.reject(error);
    }
  );
}

const ConstantsUrl = `${(
  process.env.NEXT_PUBLIC_API_URL || "https://ktg-backend.onrender.com"
).replace(/\/+$/, "")}/`;

function Api(method, url, data, router) {
  return new Promise(function (resolve, reject) {
    let token = "";
    if (typeof window !== "undefined") {
      token = localStorage?.getItem("token") || "";
    }

    axios({
      method,
      url: ConstantsUrl + url,
      data,
      headers: { Authorization: `Bearer ${token}` },
    }).then(
      (res) => {
        resolve(res.data);
      },
      (err) => {
        if (err.response) {
          if (err?.response?.status === 401) {
            if (typeof window !== "undefined") {
              localStorage.removeItem("userDetail");
              localStorage.removeItem("token");
              router?.push("/login");
            }
          }
          reject(err.response.data);
        } else {
          reject(err);
        }
      },
    );
  });
}

function ApiFormData(method, url, data, router) {
  return new Promise(function (resolve, reject) {
    let token = "";
    if (typeof window !== "undefined") {
      token = localStorage?.getItem("token") || "";
    }

    axios({
      method,
      url: ConstantsUrl + url,
      data,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }).then(
      (res) => {
        resolve(res.data);
      },
      (err) => {
        if (err.response) {
          if (err?.response?.status === 401) {
            if (typeof window !== "undefined") {
              localStorage.removeItem("userDetail");
              localStorage.removeItem("token");
              router?.push("/login");
            }
          }
          reject(err.response.data);
        } else {
          reject(err);
        }
      },
    );
  });
}

const timeSince = (date) => {
  date = new Date(date);
  const diff = new Date().valueOf() - date.valueOf();
  const seconds = Math.floor(diff / 1000);
  var interval = seconds / 31536000;

  if (interval > 1) {
    return Math.floor(interval) + " Years";
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return (
      Math.floor(interval) +
      (Math.floor(interval) > 1 ? " Months" : " Month") +
      " ago"
    );
  }
  interval = seconds / 604800;
  if (interval > 1) {
    return (
      Math.floor(interval) +
      (Math.floor(interval) > 1 ? " Weeks" : " Week") +
      " ago"
    );
  }

  interval = seconds / 86400;
  if (interval > 1) {
    return (
      Math.floor(interval) +
      (Math.floor(interval) > 1 ? " Days" : " Day") +
      " ago"
    );
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return (
      Math.floor(interval) +
      (Math.floor(interval) > 1 ? " Hours" : " Hour") +
      " ago"
    );
  }
  interval = seconds / 60;
  if (interval > 1) {
    return (
      Math.floor(interval) +
      (Math.floor(interval) > 1 ? " Min" : " min") +
      " ago"
    );
  }
  return "Just now";
};


/** Opens an admin-only PDF (label, SCAN form) in a new tab: the request needs the login token, so it can't be a plain link. */
async function openPdf(url) {
  const token = typeof window !== "undefined" ? localStorage?.getItem("token") || "" : "";
  const res = await fetch(ConstantsUrl + url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error("Could not load the PDF");
  const blobUrl = URL.createObjectURL(await res.blob());
  window.open(blobUrl, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
}

export { Api, timeSince, ApiFormData, openPdf };
