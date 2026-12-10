import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    ArrowDownLeft,
    ArrowUpRight,
    CheckCircle2
} from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/API";
import Swal from "sweetalert2";
import "./EditTransaction.css";

function EditTransaction() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        type: "EXPENSE",
        category: "",
        amount: "",
        description: "",
        transactionDate: ""
    });

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Fetch existing transaction
    useEffect(() => {
        const fetchTransaction = async () => {
            try {
                const response = await api.get(`/transactions/${id}`);

                setForm({
                    type: response.data.type,
                    category: response.data.category,
                    amount: response.data.amount,
                    description: response.data.description || "",
                    transactionDate: response.data.transactionDate
                });
            } catch (err) {
                console.error(err);

                await Swal.fire({
                    icon: "error",
                    title: "Failed to Load!",
                    text: "Unable to load transaction details.",
                    confirmButtonColor: "#4f46e5"
                });

                navigate("/transactions");
            } finally {
                setLoading(false);
            }
        };

        fetchTransaction();
    }, [id, navigate]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prevForm) => ({
            ...prevForm,
            [name]: value
        }));
    };

    // Handle Update
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.category.trim()) {
            await Swal.fire({
                icon: "warning",
                title: "Category Required!",
                text: "Please enter a category.",
                confirmButtonColor: "#4f46e5"
            });
            return;
        }

        if (!form.amount || Number(form.amount) <= 0) {
            await Swal.fire({
                icon: "warning",
                title: "Invalid Amount!",
                text: "Amount must be greater than zero.",
                confirmButtonColor: "#4f46e5"
            });
            return;
        }

        if (!form.transactionDate) {
            await Swal.fire({
                icon: "warning",
                title: "Date Required!",
                text: "Please select a transaction date.",
                confirmButtonColor: "#4f46e5"
            });
            return;
        }

        try {
            setSubmitting(true);

            const transactionData = {
                ...form,
                category: form.category.trim(),
                amount: Number(form.amount)
            };

            await api.put(`/transactions/${id}`, transactionData);

            await Swal.fire({
                icon: "success",
                title: "Transaction Updated!",
                text: "Your transaction has been updated successfully.",
                confirmButtonColor: "#4f46e5"
            });

            navigate("/transactions");
        } catch (err) {
            console.error("Update Error:", err);

            const errorMessage =
                err.response?.data?.message ||
                err.response?.data?.error ||
                (typeof err.response?.data === "string"
                    ? err.response.data
                    : null) ||
                "Failed to update transaction.";

            await Swal.fire({
                icon: "error",
                title: "Update Failed!",
                text: errorMessage,
                confirmButtonColor: "#4f46e5"
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <Navbar />

            <main className="edit-transaction-container">
                <button
                    type="button"
                    className="edit-back-btn"
                    onClick={() => navigate("/transactions")}
                >
                    <ArrowLeft size={16} />
                    <span>Back to Transactions</span>
                </button>

                {loading ? (
                    <div className="edit-skeleton-card" />
                ) : (
                    <div className="edit-transaction-card">
                        <div className="edit-card-header">
                            <span className="edit-eyebrow">Update Entry</span>
                            <h2>Edit Transaction</h2>
                            <p className="edit-subtitle">
                                Modify the details below and save your changes.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {/* Transaction Type */}
                            <div className="form-group">
                                <label>Transaction Type</label>

                                <div className="edit-type-toggle">
                                    <button
                                        type="button"
                                        className={`edit-type-btn ${
                                            form.type === "EXPENSE"
                                                ? "active-expense"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            setForm((prev) => ({
                                                ...prev,
                                                type: "EXPENSE"
                                            }))
                                        }
                                    >
                                        <ArrowUpRight size={17} />
                                        <span>Expense</span>
                                    </button>

                                    <button
                                        type="button"
                                        className={`edit-type-btn ${
                                            form.type === "INCOME"
                                                ? "active-income"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            setForm((prev) => ({
                                                ...prev,
                                                type: "INCOME"
                                            }))
                                        }
                                    >
                                        <ArrowDownLeft size={17} />
                                        <span>Income</span>
                                    </button>
                                </div>
                            </div>

                            <div className="edit-row-grid">
                                {/* Amount */}
                                <div className="form-group">
                                    <label htmlFor="edit-amount">Amount</label>

                                    <div className="edit-amount-wrap">
                                        <span className="edit-currency-prefix">
                                            ₹
                                        </span>
                                        <input
                                            id="edit-amount"
                                            type="number"
                                            name="amount"
                                            value={form.amount}
                                            onChange={handleChange}
                                            min="0.01"
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Category */}
                                <div className="form-group">
                                    <label htmlFor="edit-category">
                                        Category
                                    </label>

                                    <input
                                        id="edit-category"
                                        type="text"
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Transaction Date */}
                            <div className="form-group">
                                <label htmlFor="edit-date">
                                    Transaction Date
                                </label>

                                <input
                                    id="edit-date"
                                    type="date"
                                    name="transactionDate"
                                    value={form.transactionDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Description */}
                            <div className="form-group">
                                <label htmlFor="edit-description">
                                    Description
                                </label>

                                <textarea
                                    id="edit-description"
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    maxLength="500"
                                />
                            </div>

                            {/* Buttons */}
                            <div className="form-buttons">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    disabled={submitting}
                                    onClick={() => navigate("/transactions")}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="submit-btn"
                                    disabled={submitting}
                                >
                                    <CheckCircle2 size={17} />
                                    <span>
                                        {submitting
                                            ? "Updating..."
                                            : "Update Transaction"}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
}

export default EditTransaction;
