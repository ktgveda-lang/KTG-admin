import { useEffect, useState } from "react";
import { useRouter } from "next/router";

const AUTH_FREE_PAGES = ["/login", "/admin/login", "/forgot-password"];

const isAuth = (Component) => {
  return function IsAuth(props) {
    const router = useRouter();
    const { pathname } = router;
    const [auth, setAuth] = useState(null);

    useEffect(() => {
      const token = localStorage.getItem("token");
      const user = localStorage.getItem("userDetail");
      const isPublic = AUTH_FREE_PAGES.includes(pathname);

      if (token && user) {
        let parsedRole = "";
        try {
          parsedRole = JSON.parse(user)?.role || "";
        } catch {
          parsedRole = "";
        }
        if (!["admin", "superadmin", "manager"].includes(parsedRole)) {
          localStorage.clear();
          router.replace("/login");
          return;
        }
        if (isPublic) {
          router.replace("/");
          return;
        }
        setAuth(true);
      } else if (isPublic) {
        setAuth(true);
      } else {
        localStorage.clear();
        router.replace("/login");
      }
    }, [pathname, router]);

    if (auth === null) return null;

    return <Component {...props} />;
  };
};

export default isAuth;
