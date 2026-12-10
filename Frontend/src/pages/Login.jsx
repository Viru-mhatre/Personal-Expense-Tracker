import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/AuthService";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    Wallet,
    PieChart,
    TrendingUp,
    ShieldCheck
} from "lucide-react";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    // Returning User Check
    const [isReturningUser] = useState(
        sessionStorage.getItem("hasVisitedLogin") === "true"
    );

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Validate Field
    const validateField = (name, value) => {
        switch (name) {
            case "email":
                if (!value.trim()) {
                    return "Email is required.";
                }

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
                    return "Please enter a valid email address.";
                }

                return "";

            case "password":
                if (!value) {
                    return "Password is required.";
                }

                if (value.length < 8) {
                    return "Password must contain at least 8 characters.";
                }

                return "";

            default:
                return "";
        }
    };

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");

        if (touched[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: validateField(name, value)
            }));
        }
    };

    // Handle Blur
    const handleBlur = (e) => {
        const { name, value } = e.target;

        setTouched((prev) => ({
            ...prev,
            [name]: true
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: validateField(name, value)
        }));
    };

    // Handle Login
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const allTouched = {
            email: true,
            password: true
        };

        setTouched(allTouched);

        const newErrors = {
            email: validateField("email", formData.email),
            password: validateField("password", formData.password)
        };

        setErrors(newErrors);

        if (Object.values(newErrors).some((err) => err !== "")) {
            return;
        }

        setLoading(true);

        try {
            const response = await loginUser({
                email: formData.email.trim(),
                password: formData.password
            });

            localStorage.setItem("userName", response.name);
            localStorage.setItem("userEmail", response.email);

            sessionStorage.setItem("hasVisitedLogin", "true");

            navigate("/dashboard");
        } catch (err) {
            setError(
                err.response?.data?.message || "Invalid email or password"
            );
        } finally {
            setLoading(false);
        }
    };

    const getInputClass = (field) => {
        if (!touched[field]) return "";
        if (errors[field]) return "input-invalid";
        return "input-valid";
    };

    return (
        <div className="login-container">
            <aside className="auth-showcase">
                <div className="auth-brand-row">
                    <div className="auth-brand-badge">
                        <Wallet size={21} />
                    </div>
                    <span>ExpenseTracker</span>
                </div>

                <div className="auth-showcase-body">
                    <span className="auth-showcase-pill">
                        Smart Personal Finance
                    </span>
                    <h2>Take full control of your daily spending.</h2>
                    <p>
                        Track every rupee, monitor income vs expenses in real
                        time, and uncover where your money goes with clean
                        category insights.
                    </p>

                    <div className="auth-feature-list">
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <TrendingUp size={17} />
                            </div>
                            <span>Instant income, expense & balance overview</span>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <PieChart size={17} />
                            </div>
                            <span>Automatic spending breakdown by category</span>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <ShieldCheck size={17} />
                            </div>
                            <span>Private, token-authenticated ledger access</span>
                        </div>
                    </div>
                </div>

                <div className="auth-showcase-footer">
                    Personal Expense Tracker — Built for clarity and control.
                </div>
            </aside>

            <div className="login-form-panel">
                <div className="login-card">
                    <h1>{isReturningUser ? "Welcome Back" : "Sign In"}</h1>
                    <p>Enter your credentials to access your financial dashboard.</p>

                    {error && <div className="login-error">{error}</div>}

                    <form
                        className="login-form"
                        onSubmit={handleSubmit}
                        noValidate
                    >
                        {/* Email */}
                        <div className="login-field">
                            <label htmlFor="email">Email Address</label>

                            <div className="auth-input-wrap">
                                <Mail size={17} className="auth-input-icon" />
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    autoComplete="email"
                                    className={getInputClass("email")}
                                />
                            </div>

                            {touched.email && errors.email && (
                                <small className="login-validation-error">
                                    {errors.email}
                                </small>
                            )}
                        </div>

                        {/* Password */}
                        <div className="login-field">
                            <label htmlFor="password">Password</label>

                            <div
                                className={`auth-input-wrap login-password-field ${getInputClass(
                                    "password"
                                )}`}
                            >
                                <Lock size={17} className="auth-input-icon" />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    autoComplete="current-password"
                                />

                                <button
                                    type="button"
                                    className="login-toggle-password"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>

                            {touched.password && errors.password && (
                                <small className="login-validation-error">
                                    {errors.password}
                                </small>
                            )}
                        </div>

                        <div className="forgot-password-link">
                            <Link to="/forgot-password">Forgot Password?</Link>
                        </div>

                        <button
                            type="submit"
                            className="login-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    <div className="login-link">
                        Don&apos;t have an account?{" "}
                        <Link to="/register">Create account</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
