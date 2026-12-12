import "../styles/globals.css";
import { Poppins } from "next/font/google";
import { useEffect, useState } from "react";
import Loader from "@/components/loader";
import Layout from "@/components/layouts";
import Toaster from "@/components/toaster";
import { Provider, useDispatch } from "react-redux";
import { store } from "../redux/store";
import { setUser } from "../redux/slices/userSlice";
import "@/services/service";
import { isBusy } from "@/services/busy";
const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    display: "swap",
});
export default function AppWrapper(props) {
    return (<Provider store={store}>
      <InnerApp {...props}/>
    </Provider>);
}
function InnerApp({ Component, pageProps }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState({ type: "", message: "" });
    const dispatch = useDispatch();
    useEffect(() => {
        if (!toast.message)
            return;
        const t = setTimeout(() => setToast({ type: "", message: "" }), 5000);
        return () => clearTimeout(t);
    }, [toast]);
    useEffect(() => {
        const user = localStorage.getItem("userDetail");
        if (user) {
            try {
                dispatch(setUser(JSON.parse(user)));
            }
            catch { }
        }
    }, [dispatch]);
    return (<div className={poppins.className}>
      {toast.message && (<div className="fixed top-5 right-5 z-50 max-w-sm">
          <Toaster type={toast.type} message={toast.message}/>
        </div>)}
      <Loader open={loading}/>
      <Layout open={open} setOpen={setOpen} loader={setLoading}>
        <Component {...pageProps} loader={setLoading} toaster={setToast} busy={isBusy}/>
      </Layout>
    </div>);
}
