import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Receipt,
    ArrowDownLeft,
    ArrowUpRight,
    ArrowRight,
    Plus,
    AlertCircle,
    PieChart
} from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/API";
import "./Dashboard.css";

const CATEGORY_COLORS = [
    "#4f46e5",
    "#0ea5e9",
    "#10b981",
    "#f59e0b",
    "#ec4899",
    "#8b5cf6"
];

function Dashboard() {
    const [summary, setSummary] = useState({
        totalIncome: 0,
        totalExpense: 0,
        balance: 0
    });

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [welcomeMessage, setWelcomeMessage] = useState("");
    const welcomeInitialized = useRef(false);

    // Time-based Greeting
    const getTimeGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 17) return "Good Afternoon";
        return "Good Evening";
    };

    // Dynamic Welcome Message
    useEffect(() => {
        if (welcomeInitialized.current) {
            return;
        }

        welcomeInitialized.current = true;

        const greeting = getTimeGreeting();
        const userName = localStorage.getItem("userName");
        const userEmail = localStorage.getItem("userEmail");

        if (!userEmail) {
            setWelcomeMessage(`${greeting}! Here's your financial summary.`);
            return;
        }

        const normalizedEmail = userEmail.trim().toLowerCase();
        const visitedKey = `dashboardVisited_${normalizedEmail}`;
        const newUserKey = `isNewDashboardUser_${normalizedEmail}`;

        const isNewUser = localStorage.getItem(newUserKey);
        const hasVisited = localStorage.getItem(visitedKey);

        if (isNewUser === "true" || !hasVisited) {
            setWelcomeMessage(
                `${greeting}, ${userName || "User"}! Welcome — here's your financial summary.`
            );
            localStorage.setItem(visitedKey, "true");
            localStorage.removeItem(newUserKey);
        } else {
            setWelcomeMessage(
                `${greeting}, ${userName || "User"}! Here's your financial summary.`
            );
        }
    }, []);

    // Fetch Dashboard Data
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [summaryResponse, transactionResponse] =
                    await Promise.all([
                        api.get("/transactions/summary"),
                        api.get("/transactions")
                    ]);

                setSummary(summaryResponse.data);
                setTransactions(transactionResponse.data);
            } catch (err) {
                console.error(err);
                setError("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Format Amount
    const formatAmount = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const totalIncome = Number(summary.totalIncome || 0);
    const totalExpense = Number(summary.totalExpense || 0);
    const balance = Number(summary.balance || 0);

    // Expense Category Totals
    const categoryTotals = transactions
        .filter((transaction) => transaction.type === "EXPENSE")
        .reduce((result, transaction) => {
            const category = transaction.category || "Other";
            result[category] =
                (result[category] || 0) + Number(transaction.amount || 0);
            return result;
        }, {});

    const totalExpenseForCategories = Object.values(categoryTotals).reduce(
        (sum, val) => sum + val,
        0
    );

    const categoryData = Object.entries(categoryTotals)
        .map(([category, amount]) => ({
            category,
            amount,
            percent:
                totalExpenseForCategories > 0
                    ? Math.round((amount / totalExpenseForCategories) * 100)
                    : 0
        }))
        .sort((a, b) => b.amount - a.amount);

    const maxCategoryAmount = Math.max(
        ...categoryData.map((item) => item.amount),
        1
    );

    const maxAmount = Math.max(totalIncome, totalExpense, 1);
    const incomeWidth = (totalIncome / maxAmount) * 100;
    const expenseWidth = (totalExpense / maxAmount) * 100;
    const savingsRate =
        totalIncome > 0
            ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
            : 0;

    return (
        <div>
            <Navbar />

            <main className="dashboard-container">
                {/* DASHBOARD HEADING */}
                <div className="dashboard-heading">
                    <div>
                        <span className="dashboard-eyebrow">Financial Overview</span>
                        <h1>Dashboard</h1>
                        <p>{welcomeMessage}</p>
                    </div>
                </div>

                {error && (
                    <div className="dashboard-error-banner">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* SUMMARY KPI CARDS */}
                <section className="dashboard-cards">
                    <div className="dashboard-card balance-card">
                        <div className="card-top-row">
                            <div className="card-icon">
                                <Wallet size={21} />
                            </div>
                            <span
                                className={`card-badge ${
                                    balance >= 0 ? "positive" : "negative"
                                }`}
                            >
                                {balance >= 0 ? "Healthy" : "Deficit"}
                            </span>
                        </div>
                        <h3>Total Balance</h3>
                        <h2>
                            {loading ? (
                                <span className="skeleton-line" />
                            ) : (
                                formatAmount(balance)
                            )}
                        </h2>
                        <p>Available net balance</p>
                    </div>

                    <div className="dashboard-card income-card">
                        <div className="card-top-row">
                            <div className="card-icon">
                                <TrendingUp size={21} />
                            </div>
                            <span className="card-badge positive">Inflow</span>
                        </div>
                        <h3>Total Income</h3>
                        <h2>
                            {loading ? (
                                <span className="skeleton-line" />
                            ) : (
                                formatAmount(totalIncome)
                            )}
                        </h2>
                        <p>Total money received</p>
                    </div>

                    <div className="dashboard-card expense-card">
                        <div className="card-top-row">
                            <div className="card-icon">
                                <TrendingDown size={21} />
                            </div>
                            <span className="card-badge negative">Outflow</span>
                        </div>
                        <h3>Total Expenses</h3>
                        <h2>
                            {loading ? (
                                <span className="skeleton-line" />
                            ) : (
                                formatAmount(totalExpense)
                            )}
                        </h2>
                        <p>Total money spent</p>
                    </div>

                    <div className="dashboard-card count-card">
                        <div className="card-top-row">
                            <div className="card-icon">
                                <Receipt size={21} />
                            </div>
                            <span className="card-badge">Activity</span>
                        </div>
                        <h3>Total Transactions</h3>
                        <h2>
                            {loading ? (
                                <span className="skeleton-line" />
                            ) : (
                                transactions.length
                            )}
                        </h2>
                        <p>Recorded entries</p>
                    </div>
                </section>

                {/* ANALYTICS */}
                {!loading && (
                    <section className="analytics-grid">
                        {/* INCOME VS EXPENSE */}
                        <div className="analytics-card">
                            <div className="analytics-card-header">
                                <div>
                                    <h2>Income vs Expenses</h2>
                                    <p className="analytics-subtitle">
                                        Compare money received against spending
                                    </p>
                                </div>
                                {totalIncome > 0 && (
                                    <span className="analytics-pill">
                                        {savingsRate}% Saved
                                    </span>
                                )}
                            </div>

                            <div className="comparison-list">
                                <div className="comparison-item">
                                    <div className="comparison-label">
                                        <span className="comparison-label-left">
                                            <span className="legend-dot income" />
                                            Income
                                        </span>
                                        <strong>
                                            {formatAmount(totalIncome)}
                                        </strong>
                                    </div>

                                    <div className="comparison-track">
                                        <div
                                            className="comparison-fill income-fill"
                                            style={{ width: `${incomeWidth}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="comparison-item">
                                    <div className="comparison-label">
                                        <span className="comparison-label-left">
                                            <span className="legend-dot expense" />
                                            Expenses
                                        </span>
                                        <strong>
                                            {formatAmount(totalExpense)}
                                        </strong>
                                    </div>

                                    <div className="comparison-track">
                                        <div
                                            className="comparison-fill expense-fill"
                                            style={{ width: `${expenseWidth}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="comparison-footer">
                                <span>Net Balance</span>
                                <strong>{formatAmount(balance)}</strong>
                            </div>
                        </div>

                        {/* CATEGORY BREAKDOWN */}
                        <div className="analytics-card">
                            <div className="analytics-card-header">
                                <div>
                                    <h2>Expense Categories</h2>
                                    <p className="analytics-subtitle">
                                        Breakdown of where your money goes
                                    </p>
                                </div>
                                <span className="analytics-pill">
                                    <PieChart size={13} />
                                    {categoryData.length} Categories
                                </span>
                            </div>

                            {categoryData.length === 0 ? (
                                <p className="empty-analytics">
                                    No expense data recorded yet. Add an expense
                                    to see your category breakdown.
                                </p>
                            ) : (
                                <div className="category-list">
                                    {categoryData.map((item, index) => {
                                        const color =
                                            CATEGORY_COLORS[
                                                index % CATEGORY_COLORS.length
                                            ];
                                        return (
                                            <div
                                                className="category-item"
                                                key={item.category}
                                            >
                                                <div className="category-info">
                                                    <span className="category-name-wrap">
                                                        <span
                                                            className="legend-dot"
                                                            style={{
                                                                background: color
                                                            }}
                                                        />
                                                        {item.category}
                                                    </span>

                                                    <span className="category-amount-group">
                                                        <span className="category-percent">
                                                            {item.percent}%
                                                        </span>
                                                        <strong>
                                                            {formatAmount(
                                                                item.amount
                                                            )}
                                                        </strong>
                                                    </span>
                                                </div>

                                                <div className="category-track">
                                                    <div
                                                        className="category-fill"
                                                        style={{
                                                            width: `${
                                                                (item.amount /
                                                                    maxCategoryAmount) *
                                                                100
                                                            }%`,
                                                            background: color
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* RECENT TRANSACTIONS */}
                <section className="recent-transactions">
                    <div className="recent-heading">
                        <div>
                            <h2>Recent Transactions</h2>
                            <p>Your latest 5 financial activities</p>
                        </div>

                        <Link to="/transactions" className="view-all-link">
                            <span>View All</span>
                            <ArrowRight size={15} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="dashboard-skeleton-list">
                            <div className="dashboard-skeleton-row" />
                            <div className="dashboard-skeleton-row" />
                            <div className="dashboard-skeleton-row" />
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="empty-transactions">
                            <div className="empty-icon-wrap">
                                <Receipt size={26} />
                            </div>
                            <h3>No transactions yet</h3>
                            <p>
                                Start tracking your finances by adding your
                                first income or expense.
                            </p>
                            <Link to="/add-transaction">
                                <Plus size={16} />
                                <span>Add Transaction</span>
                            </Link>
                        </div>
                    ) : (
                        <div className="transaction-list">
                            {transactions.slice(0, 5).map((transaction) => {
                                const isIncome = transaction.type === "INCOME";
                                return (
                                    <div
                                        className="transaction-item"
                                        key={transaction.id}
                                    >
                                        <div className="transaction-details">
                                            <div
                                                className={`transaction-icon ${
                                                    isIncome
                                                        ? "income-icon"
                                                        : "expense-icon"
                                                }`}
                                            >
                                                {isIncome ? (
                                                    <ArrowDownLeft size={20} />
                                                ) : (
                                                    <ArrowUpRight size={20} />
                                                )}
                                            </div>

                                            <div className="transaction-meta">
                                                <div className="transaction-title-row">
                                                    <h4>
                                                        {transaction.category}
                                                    </h4>
                                                    <span
                                                        className={`type-pill ${
                                                            isIncome
                                                                ? "income"
                                                                : "expense"
                                                        }`}
                                                    >
                                                        {isIncome
                                                            ? "Income"
                                                            : "Expense"}
                                                    </span>
                                                </div>
                                                <p>
                                                    {transaction.description ||
                                                        "No description"}
                                                </p>
                                                <small>
                                                    {transaction.transactionDate}
                                                </small>
                                            </div>
                                        </div>

                                        <div
                                            className={`transaction-amount-col ${
                                                isIncome
                                                    ? "income-amount"
                                                    : "expense-amount"
                                            }`}
                                        >
                                            {isIncome ? "+" : "-"}
                                            {formatAmount(transaction.amount)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Dashboard;
