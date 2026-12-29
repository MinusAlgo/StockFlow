import { Menu } from "lucide-react";
import ProfileDropdown from "./ProfileDropdown";

function Navbar({ onMenuClick }) {

  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Yangon",
  });

  return (
    <header
      className="bg-white border-b border-slate-200
      px-5 lg:px-8 py-4 flex items-center
      justify-between sticky top-0 z-40"
    >

      {/* Left Side */}

      <div className="flex items-center gap-4">

        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden text-slate-600 cursor-pointer"
          aria-label="Open menu"
        >
          <Menu size={25} />
        </button>

        <div>

          <h2 className="font-semibold text-slate-800">
            StockFlow Workspace
          </h2>

          <p className="text-xs text-slate-500">
            {today}
          </p>

        </div>

      </div>

      {/* Right Side - Profile Dropdown */}

      <div className="flex items-center gap-3">

        <ProfileDropdown />

      </div>

    </header>
  );
}

export default Navbar;