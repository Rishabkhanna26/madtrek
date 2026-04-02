"use client";
import Image from "next/image";
import { useState } from "react";
import "./log-in.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faUser, faEnvelope } from "@fortawesome/free-solid-svg-icons";

export default function AuthPage() {
  const [authMode, setAuthMode] = useState("login"); 
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // form state
  const [formData, setFormData] = useState({
    usernameOrEmail: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('') // 'success' | 'error'

  function handleInputChange(e, field) {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setFormErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function validateForm() {
    const errors = {};
    if (authMode === "signup") {
      if (!formData.username?.trim()) errors.username = "Username is required";
      if (!formData.email?.trim()) errors.email = "Email is required";
  if (!formData.password) errors.password = "Password is required";
      if (!formData.confirmPassword) errors.confirmPassword = "Confirm your password";
      if (
        formData.password &&
        formData.confirmPassword &&
        formData.password !== formData.confirmPassword
      ) {
        errors.confirmPassword = "Passwords do not match";
      }
    } else {
      if (!formData.usernameOrEmail?.trim()) errors.usernameOrEmail = "Username or Email is required";
      if (!formData.password) errors.password = "Password is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/signup";
    const payload = authMode === 'login' 
      ? { username: formData.usernameOrEmail, password: formData.password } 
      : { username: formData.username, email: formData.email, password: formData.password }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const text = await res.text()
      let data
      try { data = JSON.parse(text) } catch (e) { data = { message: text } }
      if (!res.ok) {
        const err = data?.error || data?.message || `Server returned ${res.status}`
        setMessage(err)
        setMessageType('error')
        return
      }
      if (data.success || data.token) {
        // Session cookie is now set by backend; no need for localStorage
        try {
          window.dispatchEvent(new Event('authChanged'))
        } catch (e) {
          // ignore
        }
        setMessage('Operation successful')
        setMessageType('success')
        // clear form fields
        setFormData({ usernameOrEmail: '', username: '', email: '', password: '', confirmPassword: '' })
        // redirect to my-account
        // use window.location so we don't need the client-only useRouter hook here
        window.location.href = '/my-account'
      } else if (data.error || data.message) {
        setMessage(data.error || data.message)
        setMessageType('error')
      } else {
        setMessage('Unexpected response from server')
        setMessageType('error')
      }
    } catch (err) {
      // network error / CORS / server down
      setMessage(err.message || 'Network error')
      setMessageType('error')
    }
    finally {
      setLoading(false); // stop loader
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-left">
          <div className="auth-left-inner">
            <div className="auth-form">
              <h2>{authMode === "login" ? "Log in" : "Create an account"}</h2>

              <form onSubmit={handleFormSubmit} noValidate>
                {message && (
                  <div className={`auth-message ${messageType === 'success' ? 'auth-success' : 'auth-error'}`} role="status">
                    {message}
                  </div>
                )}
                {authMode === "signup" && (
                  <>
                    <label className="label-with-icon auth-field-label">
                      Username
                      <FontAwesomeIcon icon={faUser} className="label-icon" />
                    </label>
                    <input
                      className={`auth-field-input ${formErrors.username ? "input-error" : ""}`}
                      placeholder="Username"
                      value={formData.username}
                      onChange={(e) => handleInputChange(e, "username")}
                      aria-invalid={!!formErrors.username}
                    />
                    {formErrors.username && (
                      <div className="error-text">{formErrors.username}</div>
                    )}
                  </>
                )}

                <label className="label-with-icon auth-field-label">
                  {authMode === "login" ? "Username or Email" : "Email"}
                  <FontAwesomeIcon icon={faEnvelope} className="label-icon" />
                </label>

                <>
                  <input
                    className={`auth-field-input ${
                      authMode === "login" 
                        ? formErrors.usernameOrEmail ? "input-error" : ""
                        : formErrors.email ? "input-error" : ""
                    }`}
                    placeholder={authMode === "login" ? "Username or Email" : "Email"}
                    value={authMode === "login" ? formData.usernameOrEmail : formData.email}
                    onChange={(e) => handleInputChange(e, authMode === "login" ? "usernameOrEmail" : "email")}
                    aria-invalid={authMode === "login" ? !!formErrors.usernameOrEmail : !!formErrors.email}
                  />
                  {formErrors.email && (
                    <div className="error-text">{formErrors.email}</div>
                  )}
                </>

                <label className="label-with-icon">
                  Password
                  <button
                    type="button"
                    className="eye-btn"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    <FontAwesomeIcon
                      icon={showPassword ? faEye : faEyeSlash}
                      className={showPassword ? "eye-icon active" : "eye-icon"}
                    />
                  </button>
                </label>

                <div className="password-wrapper">
                  <input
                    className={`auth-field-input ${formErrors.password ? "input-error" : ""}`}
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    aria-label="Password"
                    value={formData.password}
                    onChange={(e) => handleInputChange(e, "password")}
                    aria-invalid={!!formErrors.password}
                  />
                  {formErrors.password && (
                    <div className="error-text">{formErrors.password}</div>
                  )}
                </div>

                {authMode === "signup" && (
                  <>
                    <label className="label-with-icon">
                      Confirm Password
                      <button
                        type="button"
                        className="eye-btn"
                        aria-pressed={showConfirmPassword}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        onClick={() => setShowConfirmPassword((s) => !s)}
                      >
                        <FontAwesomeIcon
                          icon={showConfirmPassword ? faEye : faEyeSlash}
                          className={showConfirmPassword ? "eye-icon active" : "eye-icon"}
                        />
                      </button>
                    </label>

                    <div className="password-wrapper">
                      <input
                        className={`auth-field-input ${
                          formErrors.confirmPassword ? "input-error" : ""
                        }`}
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm Password"
                        aria-label="Confirm Password"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange(e, "confirmPassword")}
                        aria-invalid={!!formErrors.confirmPassword}
                      />
                      {formErrors.confirmPassword && (
                        <div className="error-text">{formErrors.confirmPassword}</div>
                      )}
                    </div>
                  </>
                )}

                {/* <button className="auth-btn">
                  {authMode === "login" ? "Log in" : "Create account"}
                </button> */}
                <button className="auth-btn" disabled={loading}>
                  {loading ? (
                    <span className="loader"></span>
                  ) : authMode === "login" ? (
                    "Log in"
                  ) : (
                    "Create account"
                  )}
                </button>

              </form>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-right-inner">
            <Image height={100} width={300}
              src="/images/madoneeWhite.png"
              alt="logo"
              className="auth-logo"
            />
            <p className="auth-cta">
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}
            </p>
            <button
              className="auth-outline"
              onClick={() =>
                setAuthMode(authMode === "login" ? "signup" : "login")
              }
            >
              {authMode === "login" ? "Create account" : "Log in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
