import { useEffect, useRef, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import {
    Wallet,
    LayoutDashboard,
    ArrowLeftRight,
    PlusCircle,
    LogOut,
    ChevronDown
} from "lucide-react";

function Navbar() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const profileRef = useRef(null);

    const userName = localStorage.getItem("userName") || "User";
    const userEmail = localStorage.getItem("userEmail") || "";
    const initials =
        userName
            .trim()
            .split(/\s+/)
            .map((part) => part[0])
            .slice(0, 2)
            .join("")
            .toUpperCase() || "U";

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleLogout = () => {
        setMenuOpen(false);
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <>
            <header className="navbar">
                <div className="navbar-inner">
                    <div
                        className="navbar-brand"
                        onClick={() => navigate("/dashboard")}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                navigate("/dashboard");
                            }
                        }}
                    >
                        <div className="navbar-logo-badge">
                            <Wallet size={20} strokeWidth={2.2} />
                        </div>
                        <div className="navbar-brand-text">
                            <h2>ExpenseTracker</h2>
                            <span>Personal Finance</span>
                        </div>
                    </div>

                    <nav className="navbar-links">
                        <NavLink to="/dashboard">
                            <LayoutDashboard size={16} />
                            <span>Dashboard</span>
                        </NavLink>

                        <NavLink to="/transactions">
                            <ArrowLeftRight size={16} />
                            <span>Transactions</span>
                        </NavLink>

                        <NavLink to="/add-transaction" className="nav-cta">
                            <PlusCircle size={16} />
                            <span>Add Transaction</span>
                        </NavLink>

                        <div className="navbar-divider" />

                        <div className="navbar-profile" ref={profileRef}>
                            <button
                                type="button"
                                className={`navbar-user-chip ${
                                    menuOpen ? "open" : ""
                                }`}
                                onClick={() => setMenuOpen((prev) => !prev)}
                                aria-expanded={menuOpen}
                                aria-haspopup="menu"
                            >
                                <span className="navbar-avatar">{initials}</span>
                                <span className="navbar-username">
                                    {userName.split(" ")[0]}
                                </span>
                                <ChevronDown
                                    size={15}
                                    className={`navbar-chevron ${
                                        menuOpen ? "rotated" : ""
                                    }`}
                                />
                            </button>

                            {menuOpen && (
                                <div className="profile-dropdown" role="menu">
                                    <div className="profile-dropdown-header">
                                        <span className="profile-dropdown-avatar">
                                            {initials}
                                        </span>
                                        <div className="profile-dropdown-meta">
                                            <strong>{userName}</strong>
                                            {userEmail && <span>{userEmail}</span>}
                                        </div>
                                    </div>

                                    <div className="profile-dropdown-divider" />

                                    <button
                                        type="button"
                                        className="profile-logout-btn"
                                        onClick={handleLogout}
                                        role="menuitem"
                                    >
                                        <LogOut size={15} />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </nav>
                </div>
            </header>

            <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
                <NavLink to="/dashboard" className="mobile-nav-item">
                    <LayoutDashboard size={19} />
                    <span>Dashboard</span>
                </NavLink>

                <NavLink to="/transactions" className="mobile-nav-item">
                    <ArrowLeftRight size={19} />
                    <span>Transactions</span>
                </NavLink>

                <NavLink
                    to="/add-transaction"
                    className="mobile-nav-item mobile-nav-add"
                >
                    <PlusCircle size={20} />
                    <span>Add</span>
                </NavLink>
            </nav>
        </>
    );
}

export default Navbar;
