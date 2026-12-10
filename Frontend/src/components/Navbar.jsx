import { useNavigate, NavLink } from "react-router-dom";
import {
    Wallet,
    LayoutDashboard,
    ArrowLeftRight,
    PlusCircle,
    LogOut
} from "lucide-react";

function Navbar() {
    const navigate = useNavigate();
    const userName = localStorage.getItem("userName") || "User";
    const initials = userName
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "U";

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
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

                    <div className="navbar-user-chip" title={userName}>
                        <span className="navbar-avatar">{initials}</span>
                        <span>{userName.split(" ")[0]}</span>
                    </div>

                    <button
                        type="button"
                        className="navbar-logout-btn"
                        onClick={handleLogout}
                    >
                        <LogOut size={15} />
                        <span>Logout</span>
                    </button>
                </nav>
            </div>
        </header>
    );
}

export default Navbar;
