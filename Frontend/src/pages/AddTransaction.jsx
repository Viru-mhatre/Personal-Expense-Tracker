import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ArrowDownLeft,
    ArrowUpRight,
    CheckCircle2
} from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/API";
import Swal from "sweetalert2";
import "./AddTransaction.css";

function AddTransaction() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        type: "",
        category: "",
        amount: "",
        description: "",
        transactionDate: new Date().toISOString().split("T")[0]
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    // Validate individual fields
    const validateField = (name, value) => {
        switch (name) {
            case "type":
                return value ? "" : "Please select a transaction type.";

            case "amount":
                if (!value || value.trim() === "") {
                    return "Please enter an amount.";
                }

                if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
                    return "Amount must be greater than 0.";
                }

                return "";

            case "category":
                return value ? "" : "Please select a category.";

            case "description":
                return value.trim() === ""
                    ? "Please enter a transaction description."
                    : "";

            case "transactionDate":
                return value ? "" : "Please select a transaction date.";

            default:
                return "";
        }
    };

    // Validate entire form
    const validateForm = () => {
        const newErrors = {};

        Object.keys(formData).forEach((field) => {
            const error = validateField(field, formData[field]);
            if (error) {
                newErrors[field] = error;
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle type segmented toggle
    const handleTypeSelect = (selectedType) => {
        setFormData((prev) => ({
            ...prev,
            type: selectedType
        }));
        setTouched((prev) => ({ ...prev, type: true }));
        setErrors((prev) => ({
            ...prev,
            type: validateField("type", selectedType)
        }));
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));

        if (touched[name]) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                [name]: validateField(name, value)
            }));
        }
    };

    // Handle blur
    const handleBlur = (e) => {
        const { name, value } = e.target;

        setTouched((prevTouched) => ({
            ...prevTouched,
            [name]: true
        }));

        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: validateField(name, value)
        }));
    };

    // Submit transaction
    const handleSubmit = async (e) => {
        e.preventDefault();

        setTouched({
            type: true,
            amount: true,
            category: true,
            description: true,
            transactionDate: true
        });

        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);

            const transactionData = {
                type: formData.type,
                category: formData.category,
                amount: Number(formData.amount),
                description: formData.description.trim(),
                transactionDate: formData.transactionDate
            };

            await api.post("/transactions", transactionData);

            await Swal.fire({
                icon: "success",
                title: "Transaction Added!",
                text: "Your transaction has been added successfully.",
                confirmButtonColor: "#4f46e5"
            });

            navigate("/transactions");
        } catch (err) {
            console.error("Full Error:", err);

            const errorMessage =
                err.response?.data?.message ||
                err.response?.data?.error ||
                (typeof err.response?.data === "string"
                    ? err.response.data
                    : null) ||
                "Failed to add transaction.";

            await Swal.fire({
                icon: "error",
                title: "Transaction Failed!",
                text: errorMessage,
                confirmButtonColor: "#4f46e5"
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />

            <main className="add-transaction-container">
                <button
                    type="button"
                    className="form-back-btn"
                    onClick={() => navigate("/transactions")}
                >
                    <ArrowLeft size={16} />
                    <span>Back to Transactions</span>
                </button>

                <div className="add-transaction-card">
                    <div className="form-card-header">
                        <span className="form-eyebrow">New Entry</span>
                        <h2>Add Transaction</h2>
                        <p className="form-subtitle">
                            Record a new income or expense entry to your ledger.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate>
                        {/* Transaction Type */}
                        <div className="form-group">
                            <label>Transaction Type</label>

                            <div className="type-toggle-group">
                                <button
                                    type="button"
                                    className={`type-toggle-btn ${
                                        formData.type === "EXPENSE"
                                            ? "active-expense"
                                            : ""
                                    }`}
                                    onClick={() => handleTypeSelect("EXPENSE")}
                                >
                                    <ArrowUpRight size={17} />
                                    <span>Expense</span>
                                </button>

                                <button
                                    type="button"
                                    className={`type-toggle-btn ${
                                        formData.type === "INCOME"
                                            ? "active-income"
                                            : ""
                                    }`}
                                    onClick={() => handleTypeSelect("INCOME")}
                                >
                                    <ArrowDownLeft size={17} />
                                    <span>Income</span>
                                </button>
                            </div>

                            {errors.type && (
                                <small className="field-error">
                                    {errors.type}
                                </small>
                            )}
                        </div>

                        <div className="form-row-grid">
                            {/* Amount */}
                            <div className="form-group">
                                <label htmlFor="amount">Amount</label>

                                <div className="amount-input-wrap">
                                    <span className="currency-prefix">₹</span>
                                    <input
                                        id="amount"
                                        type="number"
                                        name="amount"
                                        placeholder="0.00"
                                        value={formData.amount}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        min="0.01"
                                        step="0.01"
                                        className={
                                            errors.amount ? "input-error" : ""
                                        }
                                    />
                                </div>

                                {errors.amount && (
                                    <small className="field-error">
                                        {errors.amount}
                                    </small>
                                )}
                            </div>

                            {/* Category */}
                            <div className="form-group">
                                <label htmlFor="category">Category</label>

                                <select
                                    id="category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={
                                        errors.category ? "input-error" : ""
                                    }
                                >
                                    <option value="" disabled>
                                        Select category
                                    </option>
                                    <option value="Food">Food</option>
                                    <option value="Salary">Salary</option>
                                    <option value="Shopping">Shopping</option>
                                    <option value="Transport">Transport</option>
                                    <option value="Entertainment">
                                        Entertainment
                                    </option>
                                    <option value="Bills">Bills</option>
                                    <option value="Health">Health</option>
                                    <option value="Education">Education</option>
                                    <option value="Other">Other</option>
                                </select>

                                {errors.category && (
                                    <small className="field-error">
                                        {errors.category}
                                    </small>
                                )}
                            </div>
                        </div>

                        {/* Transaction Date */}
                        <div className="form-group">
                            <label htmlFor="transactionDate">
                                Transaction Date
                            </label>

                            <input
                                id="transactionDate"
                                type="date"
                                name="transactionDate"
                                value={formData.transactionDate}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                className={
                                    errors.transactionDate ? "input-error" : ""
                                }
                            />

                            {errors.transactionDate && (
                                <small className="field-error">
                                    {errors.transactionDate}
                                </small>
                            )}
                        </div>

                        {/* Description */}
                        <div className="form-group">
                            <label htmlFor="description">Description</label>

                            <textarea
                                id="description"
                                name="description"
                                placeholder="e.g., Grocery shopping, Monthly salary, Metro pass..."
                                value={formData.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                rows="3"
                                className={
                                    errors.description ? "input-error" : ""
                                }
                            />

                            {errors.description && (
                                <small className="field-error">
                                    {errors.description}
                                </small>
                            )}
                        </div>

                        {/* Buttons */}
                        <div className="form-buttons">
                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => navigate("/transactions")}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="submit-btn"
                            >
                                <CheckCircle2 size={17} />
                                <span>
                                    {loading
                                        ? "Saving..."
                                        : "Save Transaction"}
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </>
    );
}

export default AddTransaction;
