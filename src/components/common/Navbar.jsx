import React, { useState } from "react";
import { Link, NavLink } from "react-router";
import menuIcon from "../../assets/NavbarIcons/menu.svg";

const featureLinks = [
  {
    label: "Marketing & Growth",
    to: "/feature/marketing-acquisition-growth",
  },
  {
    label: "Sales & CRM",
    to: "/feature/sales-crm",
  },
  {
    label: "Operation & Productivity",
    to: "/feature/operation-productivity",
  },
  {
    label: "Finance & Accounting",
    to: "/feature/finance-accounting",
  },
  {
    label: "Human Resource Information System",
    to: "/feature/human-resource-information-system",
  },
  {
    label: "Business Intelligence & AI",
    to: "/feature/business-intelligence-ai",
  },
  {
    label: "Custom & Enterprise",
    to: "/feature/custom-and-enterprise-service",
  },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFeatureOpen, setIsFeatureOpen] = useState(false);
  const [isResourceOpen, setIsResourceOpen] = useState(false);

  const closeAllMenus = () => {
    setIsMenuOpen(false);
    setIsFeatureOpen(false);
    setIsResourceOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#EFE8DD] text-[#303841] border-b-2 border-[#303841] font-sans">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 1. Brand Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link
              to="/"
              onClick={closeAllMenus}
              className="inline-flex items-center min-h-[44px] md:min-h-0 text-xl sm:text-2xl font-black tracking-tight px-3 py-1 bg-[#E5A93B] text-[#303841] border-2 border-[#303841] shadow-[3px_3px_0px_#303841] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#303841] transition-[transform,box-shadow] duration-150"
            >
              {`HiTech`}
            </Link>
          </div>

          {/* 2. Desktop Navigation Links (Hidden on Mobile, Flex on Desktop) */}
          <div className="hidden md:flex md:items-center md:space-x-6 lg:space-x-8 font-bold text-sm lg:text-base">
            <Link
              to="/#why"
              onClick={closeAllMenus}
              className="hover:text-[#A63D2F] transition-colors py-1 border-b-2 border-transparent hover:border-[#A63D2F]"
            >
              Why HiTech
            </Link>

            {/* Desktop Dropdown: Features (Mirip Resource) */}
            <div
              className="relative group"
              onMouseEnter={() => setIsFeatureOpen(true)}
              onMouseLeave={() => setIsFeatureOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsFeatureOpen(!isFeatureOpen)}
                className="flex items-center gap-1 hover:text-[#A63D2F] transition-colors py-1 border-b-2 border-transparent group-hover:border-[#A63D2F] cursor-pointer"
              >
                <span>Features</span>
                <span
                  className={`text-xs transition-transform duration-200 ${isFeatureOpen ? "rotate-180" : ""}`}
                >
                  ▼
                </span>
              </button>

              {isFeatureOpen && (
                <div className="absolute left-0 mt-1 w-60 bg-[#EFE8DD] border-2 border-[#303841] shadow-[4px_4px_0px_#303841] py-1 z-50">
                  {featureLinks.map((item, idx) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setIsFeatureOpen(false)}
                      className={({ isActive }) =>
                        `block px-4 py-2 text-sm transition-colors ${
                          idx !== featureLinks.length - 1
                            ? "border-b border-[#303841]/20"
                            : ""
                        } ${
                          isActive
                            ? "bg-[#76ABAE] text-[#303841]"
                            : "hover:bg-[#76ABAE] hover:text-[#303841]"
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Dropdown: Resource */}
            <div
              className="relative group"
              onMouseEnter={() => setIsResourceOpen(true)}
              onMouseLeave={() => setIsResourceOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsResourceOpen(!isResourceOpen)}
                className="flex items-center gap-1 hover:text-[#A63D2F] transition-colors py-1 border-b-2 border-transparent group-hover:border-[#A63D2F] cursor-pointer"
              >
                <span>Resource</span>
                <span
                  className={`text-xs transition-transform duration-200 ${isResourceOpen ? "rotate-180" : ""}`}
                >
                  ▼
                </span>
              </button>

              {/* Dropdown Menu */}
              {isResourceOpen && (
                <div className="absolute left-0 mt-1 w-48 bg-[#EFE8DD] border-2 border-[#303841] shadow-[4px_4px_0px_#303841] py-1 z-50">
                  <Link
                    to="/#tutorial"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-sm hover:bg-[#76ABAE] hover:text-[#303841] border-b border-[#303841]/20 transition-colors"
                  >
                    Tutorial
                  </Link>
                  <Link
                    to="/#testimonials"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-sm hover:bg-[#76ABAE] hover:text-[#303841] border-b border-[#303841]/20 transition-colors"
                  >
                    Testimonials
                  </Link>
                  <Link
                    to="/#podcast"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-sm hover:bg-[#76ABAE] hover:text-[#303841] border-b border-[#303841]/20 transition-colors"
                  >
                    Podcast
                  </Link>
                  <Link
                    to="/#blog"
                    onClick={closeAllMenus}
                    className="block px-4 py-2 text-sm hover:bg-[#76ABAE] hover:text-[#303841] transition-colors"
                  >
                    Blog
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/#pricing"
              onClick={closeAllMenus}
              className="hover:text-[#A63D2F] transition-colors py-1 border-b-2 border-transparent hover:border-[#A63D2F]"
            >
              Pricing
            </Link>
            <NavLink
              to="/umkm-market"
              onClick={closeAllMenus}
              className={({ isActive }) =>
                `px-2.5 py-1 border border-[#303841] rounded-sm transition-colors ${
                  isActive
                    ? "bg-[#76ABAE] text-[#303841]"
                    : "bg-[#76ABAE]/30 hover:bg-[#76ABAE]"
                }`
              }
            >
              UMKM Market
            </NavLink>
          </div>

          {/* 3. Right Actions (DarkMode, Desktop Sign In, Mobile Hamburger) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* DarkMode Toggle Pill */}
            <button
              type="button"
              className="inline-flex items-center justify-center min-h-[44px] md:min-h-0 px-3 py-2 md:px-2.5 md:py-1.5 text-xs sm:text-sm font-bold bg-[#EFE8DD] text-[#303841] border-2 border-[#303841] shadow-[2px_2px_0px_#303841] hover:bg-[#E5A93B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-[transform,box-shadow,background-color] duration-150 cursor-pointer"
            >
              DarkMode
            </button>

            {/* Sign In Button (Visible on Desktop) */}
            <Link
              to="/sign-in"
              onClick={closeAllMenus}
              className="hidden md:inline-block px-4 py-1.5 text-sm font-bold bg-[#FF5722] text-[#EFE8DD] border-2 border-[#303841] shadow-[3px_3px_0px_#303841] hover:bg-[#A63D2F] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-[transform,box-shadow,background-color] duration-150"
            >
              Sign In
            </Link>

            {/* Tombol Hamburger (Visible ONLY on Mobile) */}
            <div className="md:hidden flex items-center">
              <button
                type="button"
                aria-label="Toggle Menu"
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2.5 bg-[#E5A93B] border-2 border-[#303841] shadow-[2px_2px_0px_#303841] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-[transform,box-shadow] duration-150"
              >
                <img src={menuIcon} alt="Menu List" className="w-5 h-5 block" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 4. Mobile Hamburger Drawer (Mobile-First Dropdown Panel) */}
      {isMenuOpen && (
        <div className="text-center md:hidden bg-[#EFE8DD] border-t-2 border-[#303841] px-4 pt-3 pb-5 space-y-2 shadow-[0_6px_0px_#303841]">
          <Link
            to="/#why"
            onClick={closeAllMenus}
            className="flex items-center justify-center min-h-[44px] px-3 py-2.5 font-bold text-base border-2 border-transparent hover:border-[#303841] hover:bg-[#E5A93B] transition-colors duration-150"
          >
            Why HiTech
          </Link>

          {/* Mobile Features Accordion (Mirip Resource) */}
          <div>
            <button
              type="button"
              onClick={() => setIsFeatureOpen(!isFeatureOpen)}
              className="w-full min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2.5 font-bold text-base text-[#303841] hover:text-[#A63D2F] transition-colors cursor-pointer"
            >
              <span>Features</span>
              <span
                className={`text-xs transition-transform duration-200 ${isFeatureOpen ? "rotate-180" : ""}`}
              >
                ▼
              </span>
            </button>

            {isFeatureOpen && (
              <div className="flex flex-col bg-[#EFE8DD] py-1 divide-y divide-[#303841]/20 font-semibold text-sm text-center">
                {featureLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={closeAllMenus}
                    className={({ isActive }) =>
                      `flex items-center justify-center min-h-[44px] py-2.5 px-3 transition-colors ${
                        isActive
                          ? "bg-[#76ABAE] text-[#303841]"
                          : "hover:text-[#A63D2F]"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Resource Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setIsResourceOpen(!isResourceOpen)}
              className="w-full min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2.5 font-bold text-base text-[#303841] hover:text-[#A63D2F] transition-colors cursor-pointer"
            >
              <span>Resource</span>
              <span
                className={`text-xs transition-transform duration-200 ${isResourceOpen ? "rotate-180" : ""}`}
              >
                ▼
              </span>
            </button>

            {isResourceOpen && (
              <div className="flex flex-col bg-[#EFE8DD] py-1 divide-y divide-[#303841]/20 font-semibold text-sm text-center">
                <Link
                  to="/#tutorial"
                  onClick={closeAllMenus}
                  className="flex items-center justify-center min-h-[44px] py-2.5 px-3 hover:text-[#A63D2F]"
                >
                  Tutorial
                </Link>
                <Link
                  to="/#testimonials"
                  onClick={closeAllMenus}
                  className="flex items-center justify-center min-h-[44px] py-2.5 px-3 hover:text-[#A63D2F]"
                >
                  Testimonials
                </Link>
                <Link
                  to="/#podcast"
                  onClick={closeAllMenus}
                  className="flex items-center justify-center min-h-[44px] py-2.5 px-3 hover:text-[#A63D2F]"
                >
                  Podcast
                </Link>
                <Link
                  to="/#blog"
                  onClick={closeAllMenus}
                  className="flex items-center justify-center min-h-[44px] py-2.5 px-3 hover:text-[#A63D2F]"
                >
                  Blog
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/#pricing"
            onClick={closeAllMenus}
            className="flex items-center justify-center min-h-[44px] px-3 py-2.5 font-bold text-base border-2 border-transparent hover:border-[#303841] hover:bg-[#E5A93B] transition-colors duration-150"
          >
            Pricing
          </Link>
          <NavLink
            to="/umkm-market"
            onClick={closeAllMenus}
            className={({ isActive }) =>
              `flex items-center justify-center min-h-[44px] px-3 py-2.5 font-bold text-base border-2 border-[#303841] transition-colors duration-150 ${
                isActive
                  ? "bg-[#76ABAE] text-[#303841]"
                  : "bg-[#76ABAE]/30 hover:bg-[#76ABAE]"
              }`
            }
          >
            UMKM Market
          </NavLink>

          {/* Sign In CTA in Mobile Menu */}
          <div className="pt-2">
            <Link
              to="/sign-in"
              onClick={closeAllMenus}
              className="inline-flex items-center justify-center min-h-[44px] w-full px-4 py-2.5 text-sm font-bold bg-[#FF5722] text-[#EFE8DD] border-2 border-[#303841] shadow-[3px_3px_0px_#303841] hover:bg-[#A63D2F] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-[transform,box-shadow,background-color] duration-150"
            >
              Sign In
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;