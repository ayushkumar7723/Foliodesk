
import React, { useState, useEffect, useCallback } from "react";
import {
    BookOpen,
    Clock,
    CheckCircle,
    Search,
    Undo2,
    X,
    RefreshCw
} from "lucide-react";

import {
    getAllBorrowRecords,
    returnBook
} from "../services/borrowRecordService";

import "./Returns.css";

const Returns = () => {
    const [records, setRecords] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("Pending Returns");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [formError, setFormError] = useState("");

    const [selectedRecord, setSelectedRecord] = useState(null);

    const fetchRecords = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getAllBorrowRecords();
            setRecords(response.data.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch borrow records."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    const today = new Date();
    const todayString =
        today.getFullYear() +
        "-" +
        String(today.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(today.getDate()).padStart(2, "0");

    const isOverdue = (record) =>
        record.status === "BORROWED" &&
        record.dueDate &&
        record.dueDate < todayString;

    const pendingRecords = records.filter(
        (record) => record.status === "BORROWED"
    );

    const overdueRecords = records.filter(isOverdue);

    const returnedRecords = records.filter(
        (record) => record.status === "RETURNED"
    );

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    };

    const getOverdueDays = (dueDate) => {
        if (!dueDate || dueDate >= todayString) return 0;

        const current = Date.parse(`${todayString}T00:00:00Z`);
        const due = Date.parse(`${dueDate}T00:00:00Z`);

        return Math.max(
            0,
            Math.floor((current - due) / 86400000)
        );
    };

    let displayedRecords = [];

    if (activeTab === "Pending Returns") {
        displayedRecords = pendingRecords;
    } else if (activeTab === "Overdue") {
        displayedRecords = overdueRecords;
    } else {
        displayedRecords = returnedRecords;
    }

    const search = searchTerm.toLowerCase().trim();

    const filteredRecords = displayedRecords
        .filter(
            (record) =>
                (record.bookName || "").toLowerCase().includes(search) ||
                (record.memberName || "").toLowerCase().includes(search)
        )
        .sort((a, b) => {
            if (activeTab === "Return History") {
                return (b.returnDate || "").localeCompare(
                    a.returnDate || ""
                );
            }

            return (a.dueDate || "").localeCompare(b.dueDate || "");
        });

    const openReturnModal = (record) => {
        setSelectedRecord(record);
        setFormError("");
        setSuccess("");
    };

    const handleReturn = async () => {
        if (!selectedRecord || saving) return;

        setSaving(true);
        setFormError("");
        setError("");

        try {
            await returnBook(selectedRecord.id);

            setSuccess(
                `"${selectedRecord.bookName}" returned successfully.`
            );

            setSelectedRecord(null);
            await fetchRecords();
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                "Failed to return the book. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const stats = [
        {
            label: "Pending Returns",
            value: pendingRecords.length,
            icon: BookOpen,
            color: "orange"
        },
        {
            label: "Overdue Books",
            value: overdueRecords.length,
            icon: Clock,
            color: "red"
        },
        {
            label: "Returned Books",
            value: returnedRecords.length,
            icon: CheckCircle,
            color: "green"
        }
    ];

    return (
        <div className="returns-page">

            <div className="returns-header">
                <div>
                    <h1>Returns</h1>
                    <p>Manage book returns and monitor overdue books.</p>
                </div>

                <button
                    className="returns-refresh-btn"
                    onClick={fetchRecords}
                    disabled={loading || saving}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="returns-stats">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div className="returns-stat-card" key={stat.label}>
                            <div className={`returns-stat-icon ${stat.color}`}>
                                <Icon size={26} />
                            </div>

                            <div>
                                <p>{stat.label}</p>
                                <h2>{stat.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>

            {error && (
                <div className="returns-alert error">{error}</div>
            )}

            {success && (
                <div className="returns-alert success">{success}</div>
            )}

            <div className="returns-table-card">

                <div className="returns-toolbar">

                    <div className="returns-search">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by book or member..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="returns-tabs">
                        {[
                            "Pending Returns",
                            "Overdue",
                            "Return History"
                        ].map((tab) => (
                            <button
                                key={tab}
                                className={activeTab === tab ? "selected" : ""}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                </div>

                <div className="returns-table-wrapper">
                    <table className="returns-table">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Book</th>
                                <th>Member</th>
                                <th>Issue Date</th>
                                <th>Due Date</th>

                                {activeTab === "Return History" && (
                                    <th>Return Date</th>
                                )}

                                <th>Status</th>

                                {activeTab !== "Return History" && (
                                    <th>Action</th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="returns-empty">
                                        Loading records...
                                    </td>
                                </tr>
                            ) : filteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="returns-empty">
                                        {searchTerm.trim()
                                            ? "No matching records found."
                                            : activeTab === "Overdue"
                                                ? "No overdue books."
                                                : activeTab === "Return History"
                                                    ? "No return history found."
                                                    : "No pending returns."}
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map((record) => (
                                    <tr key={record.id}>

                                        <td>#{record.id}</td>

                                        <td>
                                            <div className="returns-book-name">
                                                <div className="returns-book-icon">
                                                    <BookOpen size={17} />
                                                </div>
                                                {record.bookName}
                                            </div>
                                        </td>

                                        <td>{record.memberName}</td>

                                        <td>{formatDate(record.issueDate)}</td>

                                        <td
                                            className={
                                                isOverdue(record) ? "overdue-date" : ""
                                            }
                                        >
                                            {formatDate(record.dueDate)}
                                        </td>

                                        {activeTab === "Return History" && (
                                            <td>{formatDate(record.returnDate)}</td>
                                        )}

                                        <td>
                                            <span
                                                className={`returns-status ${record.status === "RETURNED"
                                                        ? "returned"
                                                        : isOverdue(record)
                                                            ? "overdue"
                                                            : "pending"
                                                    }`}
                                            >
                                                {record.status === "RETURNED"
                                                    ? "Returned"
                                                    : isOverdue(record)
                                                        ? `${getOverdueDays(record.dueDate)}d Overdue`
                                                        : "Pending"}
                                            </span>
                                        </td>

                                        {activeTab !== "Return History" && (
                                            <td>
                                                <button
                                                    className="returns-action-btn"
                                                    onClick={() => openReturnModal(record)}
                                                    disabled={saving || loading}
                                                >
                                                    <Undo2 size={16} />
                                                    Return Book
                                                </button>
                                            </td>
                                        )}

                                    </tr>
                                ))
                            )}
                        </tbody>

                    </table>
                </div>

                <div className="returns-table-footer">
                    Showing {filteredRecords.length} of{" "}
                    {displayedRecords.length} records
                </div>

            </div>

            {selectedRecord && (
                <div className="returns-modal-overlay">

                    <div
                        className="returns-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="return-modal-title"
                    >

                        <div className="returns-modal-header">
                            <div>
                                <h2 id="return-modal-title">Confirm Return</h2>
                                <p>Review the details before returning this book.</p>
                            </div>

                            <button
                                className="returns-close-btn"
                                onClick={() => setSelectedRecord(null)}
                                disabled={saving}
                                aria-label="Close"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {formError && (
                            <div className="returns-alert error">
                                {formError}
                            </div>
                        )}

                        <div className="returns-details">

                            <div className="returns-detail-row">
                                <span>Book</span>
                                <strong>{selectedRecord.bookName}</strong>
                            </div>

                            <div className="returns-detail-row">
                                <span>Member</span>
                                <strong>{selectedRecord.memberName}</strong>
                            </div>

                            <div className="returns-detail-row">
                                <span>Issue Date</span>
                                <strong>
                                    {formatDate(selectedRecord.issueDate)}
                                </strong>
                            </div>

                            <div className="returns-detail-row">
                                <span>Due Date</span>
                                <strong>
                                    {formatDate(selectedRecord.dueDate)}
                                </strong>
                            </div>

                            <div className="returns-detail-row">
                                <span>Return Date</span>
                                <strong>{formatDate(todayString)}</strong>
                            </div>

                        </div>

                        {isOverdue(selectedRecord) && (
                            <div className="returns-overdue-warning">
                                <Clock size={18} />

                                This book is overdue by{" "}
                                {getOverdueDays(selectedRecord.dueDate)} day(s).
                            </div>
                        )}

                        <div className="returns-info">
                            <CheckCircle size={19} />

                            Returning this book will automatically increase
                            its available copies in the library inventory.
                        </div>

                        <div className="returns-modal-footer">

                            <button
                                className="returns-cancel-btn"
                                onClick={() => setSelectedRecord(null)}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                className="returns-confirm-btn"
                                onClick={handleReturn}
                                disabled={saving}
                            >
                                <Undo2 size={17} />

                                {saving ? "Returning..." : "Confirm Return"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default Returns;
