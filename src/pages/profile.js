import isAuth from "@/components/isAuth";
import { useAppSelector } from "@/redux/hooks";

function AdminProfile() {
  const user = useAppSelector((state) => state.user?.user);

  return (
    <div className="max-w-xl rounded-2xl border border-[#E2E8E1] bg-white p-6 sm:p-8 shadow-sm">
      <h1 className="text-xl font-semibold text-[#1B4332]">Admin Profile</h1>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
          <dt className="text-[#4F5D54]">Name</dt>
          <dd className="font-medium text-[#1C2620]">{user?.fullname || "—"}</dd>
        </div>
        <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
          <dt className="text-[#4F5D54]">Email</dt>
          <dd className="font-medium text-[#1C2620]">{user?.email || "—"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4F5D54]">Role</dt>
          <dd className="font-medium uppercase text-[#1B4332]">{user?.role || "admin"}</dd>
        </div>
      </dl>
    </div>
  );
}

export default isAuth(AdminProfile);
