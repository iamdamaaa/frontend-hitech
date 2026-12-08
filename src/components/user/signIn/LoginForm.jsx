import { NavLink, useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { loginUser } from "@/service/authService";

const INITIAL_FORM_DATA = {
  identifier: "",
  password: "",
};

function LoginForm({ onRegisterClick, onLoginSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const registerSuccess = location.state?.registerSuccess || "";

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
    }
    if (serverError) {
      setServerError("");
    }
  };

  const validate = () => {
    const newErrors = {};
    const trimmedIdentifier = formData.identifier.trim();

    if (!trimmedIdentifier) {
      newErrors.identifier = "Email or username is required";
    } else if (trimmedIdentifier.includes("@")) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedIdentifier)) {
        newErrors.identifier = "Enter a valid email address";
      }
    } else if (!/^[a-zA-Z0-9._-]{3,50}$/.test(trimmedIdentifier)) {
      newErrors.identifier =
        "Enter a valid username (min 3 characters, no spaces)";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const trimmedIdentifier = formData.identifier.trim();
    const isEmail = trimmedIdentifier.includes("@");

    const payload = {
      identifier: isEmail ? trimmedIdentifier.toLowerCase() : trimmedIdentifier,
      password: formData.password,
    };

    setIsSubmitting(true);
    try {
      const responseData = await loginUser(payload);
      setFormData(INITIAL_FORM_DATA);

      if (typeof onLoginSuccess === "function") {
        onLoginSuccess(responseData.user ?? null);
      }

      navigate("/dashboard", { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Login gagal. Periksa kembali kredensial atau koneksi server.";
      setServerError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = () => {
    if (typeof onRegisterClick === "function") {
      onRegisterClick();
    }
  };

  return (
    <div
      style={{
        "--bg-cream": "#EFE8DD",
        "--text-charcoal": "#303841",
        "--accent-orange": "#FF5722",
        "--accent-teal": "#76ABAE",
        "--accent-mustard": "#E5A93B",
        "--accent-rust": "#A63D2F",
        "--font-h": "'Syne', sans-serif",
        "--font-body": "'Space Grotesk', sans-serif",
        backgroundColor: "var(--bg-cream)",
        color: "var(--text-charcoal)",
        fontFamily: "var(--font-body)",
      }}
      className="relative w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-10"
    >
      <style>{`
        @keyframes retroCardEnter {
          0% { opacity: 0; transform: translate3d(0px, 14px, 0px); }
          100% { opacity: 1; transform: translate3d(0px, 0px, 0px); }
        }
        .retro-card-enter {
          animation: retroCardEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
          will-change: transform, opacity;
        }
        @media (prefers-reduced-motion: reduce) {
          .retro-card-enter {
            animation: none !important;
          }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--text-charcoal) 1px, transparent 1px), linear-gradient(to bottom, var(--text-charcoal) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <main className="relative z-10 mx-auto w-full max-w-md sm:max-w-lg lg:max-w-xl">
        <div
          style={{
            backgroundColor: "var(--accent-mustard)",
            borderColor: "var(--text-charcoal)",
            boxShadow: "4px 4px 0px var(--text-charcoal)",
          }}
          className="mb-4 flex items-center justify-between border-2 px-3 py-2 sm:px-4"
        >
          <div className="flex items-center gap-2">
            <span
              style={{
                backgroundColor: "var(--accent-orange)",
                borderColor: "var(--text-charcoal)",
              }}
              className="inline-block h-3 w-3 rounded-full border-2"
            />
            <span
              style={{
                backgroundColor: "var(--accent-teal)",
                borderColor: "var(--text-charcoal)",
              }}
              className="inline-block h-3 w-3 rounded-full border-2"
            />
            <span
              style={{
                backgroundColor: "var(--bg-cream)",
                borderColor: "var(--text-charcoal)",
              }}
              className="inline-block h-3 w-3 rounded-full border-2"
            />
            <span
              style={{ fontFamily: "var(--font-h)" }}
              className="ml-1 text-xs font-bold tracking-wider uppercase sm:text-sm"
            >
              RETRO_90S // LOGIN_OS
            </span>
          </div>
        </div>

        <section
          style={{
            backgroundColor: "#F7F2E9",
            borderColor: "var(--text-charcoal)",
            boxShadow: "8px 8px 0px var(--text-charcoal)",
          }}
          className="retro-card-enter border-2 p-5 sm:p-7"
        >
          <div className="mb-5 border-b-2 border-dashed border-[#303841] pb-3">
            <h1
              style={{ fontFamily: "var(--font-h)" }}
              className="text-xl font-extrabold tracking-wide uppercase sm:text-2xl"
            >
              Login Form
            </h1>
            <p className="mt-1 text-xs font-medium sm:text-sm">
              Sign in with your email or username to access your account.
            </p>
          </div>

          {registerSuccess && !serverError && (
            <div
              role="status"
              style={{
                backgroundColor: "var(--accent-teal)",
                borderColor: "var(--text-charcoal)",
                color: "var(--text-charcoal)",
                boxShadow: "3px 3px 0px var(--text-charcoal)",
              }}
              className="mb-4 border-2 px-3.5 py-2.5 text-xs font-bold sm:text-sm"
            >
              {registerSuccess}
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              style={{
                backgroundColor: "var(--bg-cream)",
                borderColor: "var(--accent-rust)",
                color: "var(--accent-rust)",
                boxShadow: "3px 3px 0px var(--accent-rust)",
              }}
              className="mb-4 border-2 px-3.5 py-2.5 text-xs font-bold sm:text-sm"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="identifier"
                className="mb-1.5 block text-xs font-bold tracking-wider uppercase sm:text-sm"
              >
                email or username:
              </label>
              <input
                type="text"
                id="identifier"
                name="identifier"
                value={formData.identifier}
                onChange={handleChange}
                placeholder="your.email@example.com or your_username"
                style={{
                  backgroundColor: "var(--bg-cream)",
                  borderColor: errors.identifier
                    ? "var(--accent-rust)"
                    : "var(--text-charcoal)",
                  boxShadow: "3px 3px 0px var(--text-charcoal)",
                }}
                className="w-full border-2 px-3.5 py-2.5 text-sm font-medium transition-transform duration-150 focus:-translate-x-0.5 focus:-translate-y-0.5 focus:outline-none sm:text-base"
              />
              {errors.identifier && (
                <small
                  style={{ color: "var(--accent-rust)" }}
                  className="mt-1 block text-xs font-bold"
                >
                  {errors.identifier}
                </small>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold tracking-wider uppercase sm:text-sm"
              >
                password:
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Your Password Here"
                style={{
                  backgroundColor: "var(--bg-cream)",
                  borderColor: errors.password
                    ? "var(--accent-rust)"
                    : "var(--text-charcoal)",
                  boxShadow: "3px 3px 0px var(--text-charcoal)",
                }}
                className="w-full border-2 px-3.5 py-2.5 text-sm font-medium transition-transform duration-150 focus:-translate-x-0.5 focus:-translate-y-0.5 focus:outline-none sm:text-base"
              />
              {errors.password && (
                <small
                  style={{ color: "var(--accent-rust)" }}
                  className="mt-1 block text-xs font-bold"
                >
                  {errors.password}
                </small>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                backgroundColor: "var(--accent-orange)",
                color: "var(--bg-cream)",
                borderColor: "var(--text-charcoal)",
                boxShadow: "5px 5px 0px var(--text-charcoal)",
                fontFamily: "var(--font-h)",
              }}
              className="mt-2 w-full cursor-pointer border-2 px-5 py-3 text-sm font-extrabold tracking-wider uppercase transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t-2 border-dashed border-[#303841] pt-4 text-center sm:flex-row sm:text-left">
            <span className="text-xs font-semibold sm:text-sm">
              Don&apos;t have an account yet?
            </span>
            <NavLink
              to="/register"
              onClick={handleRegister}
              style={({ isActive }) => ({
                backgroundColor: isActive ? "#E5A93B" : "var(--bg-cream)",
                color: "var(--text-charcoal)",
                borderColor: "var(--text-charcoal)",
                boxShadow: isActive ? "none" : "3px 3px 0px var(--text-charcoal)",
                fontFamily: "var(--font-h)",
              })}
              className={({ isActive }) =>
                `inline-block w-full cursor-pointer border-2 px-4 py-2 text-center text-xs font-extrabold tracking-wider uppercase transition-transform duration-150 sm:w-auto ${
                  isActive
                    ? "translate-x-0.5 translate-y-0.5 bg-[#E5A93B]"
                    : "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#E5A93B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                }`
              }
            >
              Register
            </NavLink>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LoginForm;