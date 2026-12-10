import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    RotateCcw,
    ArrowDownLeft,
    ArrowUpRight,
    Calendar,
    Pencil,
    Trash2,
    Receipt,
    AlertCircle
} from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/API";
import Swal from "sweetalert2";
import "./Transactions.css";

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const navigate = useNavigate();

    // Fetch transactions
    useEffect(() => {
        fetchTransactions();
    }, [startDate, endDate]);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const response = await api.get("/transactions", { params });
            setTransactions(response.data);
        } catch (err) {
            console.error(err);
            setError("Failed to load transactions.");
        } finally {
            setLoading(false);
        }
    };

    // Format amount
    const formatAmount = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    // Categories
    const categories = [
        ...new Set(
            transactions
                .map((transaction) => transaction.category)
                .filter(Boolean)
        )
    ].sort();

    // Filter transactions
    const filteredTransactions = useMemo(() => {
        let result = [...transactions];

        if (search.trim()) {
            const searchText = search.toLowerCase();

            result = result.filter(
                (transaction) =>
                    transaction.category?.toLowerCase().includes(searchText) ||
                    transaction.description?.toLowerCase().includes(searchText)
            );
        }

        if (typeFilter !== "ALL") {
            result = result.filter(
                (transaction) => transaction.type === typeFilter
            );
        }

        if (categoryFilter !== "ALL") {
            result = result.filter(
                (transaction) => transaction.category === categoryFilter
            );
        }

        return result;
    }, [transactions, search, typeFilter, categoryFilter]);

    // Summary totals for filtered list
    const filteredStats = useMemo(() => {
        return filteredTransactions.reduce(
            (acc, tx) => {
                const amount = Number(tx.amount || 0);
                if (tx.type === "INCOME") {
                    acc.income += amount;
                } else {
                    acc.expense += amount;
                }
                return acc;
            },
            { income: 0, expense: 0 }
        );
    }, [filteredTransactions]);

    // Delete transaction with SweetAlert2
    const handleDelete = async (id) => {
        const confirmDelete = await Swal.fire({
            icon: "warning",
            title: "Are you sure?",
            text: "You won't be able to recover this transaction!",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete!",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#e11d48",
            cancelButtonColor: "#64748b",
            reverseButtons: true
        });

        if (!confirmDelete.isConfirmed) return;

        try {
            await api.delete(`/transactions/${id}`);

            setTransactions((previous) =>
                previous.filter((transaction) => transaction.id !== id)
            );

            await Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Transaction deleted successfully.",
                confirmButtonColor: "#4f46e5"
            });
        } catch (err) {
            console.error(err);

            Swal.fire({
                icon: "error",
                title: "Delete Failed!",
                text:
                    err.response?.data?.message ||
                    "Failed to delete transaction.",
                confirmButtonColor: "#4f46e5"
            });
        }
    };

    // Clear filters
    const clearFilters = () => {
        setSearch("");
        setTypeFilter("ALL");
        setCategoryFilter("ALL");
        setStartDate("");
        setEndDate("");
    };

    return (
        <>
            <Navbar />

            <main className="transactions-page">
                {/* Header */}
                <div className="transactions-header">
                    <div>
                        <span className="transactions-eyebrow">Ledger</span>
                        <h1>All Transactions</h1>
                        <p>Search, filter, and manage your income and expenses.</p>
                    </div>

                    <button
                        type="button"
                        className="add-transaction-btn"
                        onClick={() => navigate("/add-transaction")}
                    >
                        <Plus size={17} />
                        <span>Add Transaction</span>
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="error-message">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Summary Strip */}
                {!loading && (
                    <div className="transactions-summary-strip">
                        <div className="summary-mini-card">
                            <span>Showing Entries</span>
                            <strong>{filteredTransactions.length}</strong>
                        </div>
                        <div className="summary-mini-card">
                            <span>Filtered Income</span>
                            <strong className="income">
                                +{formatAmount(filteredStats.income)}
                            </strong>
                        </div>
                        <div className="summary-mini-card">
                            <span>Filtered Expenses</span>
                            <strong className="expense">
                                -{formatAmount(filteredStats.expense)}
                            </strong>
                        </div>
                        <div className="summary-mini-card">
                            <span>Net Flow</span>
                            <strong>
                                {formatAmount(
                                    filteredStats.income - filteredStats.expense
                                )}
                            </strong>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="transaction-filters">
                    <div className="filter-search-wrap">
                        <Search size={16} className="filter-search-icon" />
                        <input
                            type="text"
                            placeholder="Search category or description..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        aria-label="Filter by type"
                    >
                        <option value="ALL">All Types</option>
                        <option value="INCOME">Income</option>
                        <option value="EXPENSE">Expense</option>
                    </select>

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        aria-label="Filter by category"
                    >
                        <option value="ALL">All Categories</option>
                        {categories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        aria-label="Start date"
                        title="Start date"
                    />

                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        aria-label="End date"
                        title="End date"
                    />

                    <button
                        type="button"
                        className="clear-filter-btn"
                        onClick={clearFilters}
                    >
                        <RotateCcw size={15} />
                        <span>Reset</span>
                    </button>
                </div>

                {/* Transactions List */}
                <div className="transactions-list">
                    {loading ? (
                        <div className="transactions-skeleton">
                            <div className="transactions-skeleton-card" />
                            <div className="transactions-skeleton-card" />
                            <div className="transactions-skeleton-card" />
                            <div className="transactions-skeleton-card" />
                        </div>
                    ) : filteredTransactions.length === 0 ? (
                        <div className="empty-message">
                            <div className="empty-state-icon">
                                <Receipt size={26} />
                            </div>
                            <h3>No Transactions Found</h3>
                            <p>
                                Try adjusting your filters or add a new
                                transaction.
                            </p>
                            <button
                                type="button"
                                className="add-transaction-btn"
                                onClick={() => navigate("/add-transaction")}
                            >
                                <Plus size={16} />
                                <span>Add Transaction</span>
                            </button>
                        </div>
                    ) : (
                        filteredTransactions.map((transaction) => {
                            const isIncome = transaction.type === "INCOME";
                            return (
                                <div
                                    className="transaction-card"
                                    key={transaction.id}
                                >
                                    <div className="transaction-card-left">
                                        <div
                                            className={`transaction-type-badge ${
                                                isIncome ? "income" : "expense"
                                            }`}
                                        >
                                            {isIncome ? (
                                                <ArrowDownLeft size={20} />
                                            ) : (
                                                <ArrowUpRight size={20} />
                                            )}
                                        </div>

                                        <div className="transaction-info">
                                            <div className="transaction-info-top">
                                                <h3>{transaction.category}</h3>
                                                <span
                                                    className={`tx-pill ${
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

                                            <span className="transaction-date">
                                                <Calendar size={12} />
                                                {transaction.transactionDate}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="transaction-right">
                                        <div
                                            className={`transaction-amount ${
                                                isIncome ? "income" : "expense"
                                            }`}
                                        >
                                            {isIncome ? "+" : "-"}
                                            {formatAmount(transaction.amount)}
                                        </div>

                                        <div className="transaction-actions">
                                            <button
                                                type="button"
                                                className="edit-btn"
                                                onClick={() =>
                                                    navigate(
                                                        `/edit-transaction/${transaction.id}`
                                                    )
                                                }
                                            >
                                                <Pencil size={14} />
                                                <span>Edit</span>
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-btn"
                                                onClick={() =>
                                                    handleDelete(transaction.id)
                                                }
                                            >
                                                <Trash2 size={14} />
                                                <span>Delete</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </main>
        </>
    );
}

export default Transactions;
