
import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  ClipboardList,
  BookOpen,
  CheckCircle,
  Clock,
  CalendarPlus,
  Undo2,
  Archive,
  Trash2,
  X
} from "lucide-react";

import {
  getAllBorrowRecords,
  createBorrowRecord,
  extendBorrowRecord,
  returnBook,
  softDeleteBorrowRecord,
  deleteBorrowRecord
} from "../services/borrowRecordService";

import { getAllBooks } from "../services/bookService";
import { getAllMembers } from "../services/memberService";

import "./BorrowRecords.css";

const BorrowRecords = () => {
  const [records, setRecords] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formError, setFormError] = useState("");

  const [showIssueForm, setShowIssueForm] = useState(false);
  const [extensionRecord, setExtensionRecord] = useState(null);

  const [bookId, setBookId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [extendByDays, setExtendByDays] = useState(3);

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (data?.fieldErrors) {
      return Object.values(data.fieldErrors).join(", ");
    }

    return data?.message || "Something went wrong. Please try again.";
  };

  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      const [recordResponse, bookResponse, memberResponse] =
        await Promise.all([
          getAllBorrowRecords(),
          getAllBooks(),
          getAllMembers()
        ]);

      setRecords(recordResponse.data.data);
      setBooks(bookResponse.data);
      setMembers(memberResponse.data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  const totalRecords = records.length;

  const borrowedCount = records.filter(
    (record) => record.status === "BORROWED"
  ).length;

  const returnedCount = records.filter(
    (record) => record.status === "RETURNED"
  ).length;

  const overdueCount = records.filter(isOverdue).length;

  const availableBooks = books.filter(
    (book) => book.availableCopies > 0
  );

  const filteredRecords = records.filter((record) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      (record.bookName || "").toLowerCase().includes(search) ||
      (record.memberName || "").toLowerCase().includes(search);

    let matchesStatus = true;

    if (statusFilter === "Borrowed") {
      matchesStatus = record.status === "BORROWED";
    } else if (statusFilter === "Returned") {
      matchesStatus = record.status === "RETURNED";
    } else if (statusFilter === "Overdue") {
      matchesStatus = isOverdue(record);
    }

    return matchesSearch && matchesStatus;
  });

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

  const openIssueForm = () => {
    setBookId("");
    setMemberId("");
    setFormError("");
    setShowIssueForm(true);
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();

    if (!bookId || !memberId) {
      setFormError("Please select a book and a member.");
      return;
    }

    setSaving(true);
    setFormError("");
    setSuccess("");

    try {
      await createBorrowRecord({
        bookId: Number(bookId),
        memberId: Number(memberId)
      });

      setShowIssueForm(false);
      setSuccess("Book issued successfully.");
      await fetchData();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openExtensionForm = (record) => {
    setExtensionRecord(record);
    setExtendByDays(3);
    setFormError("");
  };

  const handleExtension = async (e) => {
    e.preventDefault();

    const days = Number(extendByDays);

    if (!Number.isInteger(days) || days < 1 || days > 7) {
      setFormError("Extension must be between 1 and 7 days.");
      return;
    }

    setSaving(true);
    setFormError("");
    setSuccess("");

    try {
      await extendBorrowRecord(extensionRecord.id, days);

      setExtensionRecord(null);
      setSuccess("Due date extended successfully.");
      await fetchData();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRecordAction = async (action, message) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await action();
      setSuccess(message);
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = (record) => {
    if (!window.confirm(`Return "${record.bookName}"?`)) return;

    handleRecordAction(
      () => returnBook(record.id),
      "Book returned successfully."
    );
  };

  const handleSoftDelete = (record) => {
    if (!window.confirm("Archive this borrow record?")) return;

    handleRecordAction(
      () => softDeleteBorrowRecord(record.id),
      "Borrow record archived successfully."
    );
  };

  const handleDelete = (record) => {
    if (!window.confirm(
      "Permanently delete this borrow record? This cannot be undone."
    )) return;

    handleRecordAction(
      () => deleteBorrowRecord(record.id),
      "Borrow record deleted successfully."
    );
  };

  const stats = [
    {
      label: "Total Records",
      value: totalRecords,
      icon: ClipboardList,
      color: "blue"
    },
    {
      label: "Currently Borrowed",
      value: borrowedCount,
      icon: BookOpen,
      color: "orange"
    },
    {
      label: "Returned",
      value: returnedCount,
      icon: CheckCircle,
      color: "green"
    },
    {
      label: "Overdue",
      value: overdueCount,
      icon: Clock,
      color: "red"
    }
  ];

  return (
    <div className="borrow-page">

      <div className="borrow-header">
        <div>
          <h1>Borrow Records</h1>
          <p>Manage book borrowing and track due dates.</p>
        </div>

        <button
          className="borrow-primary-btn"
          onClick={openIssueForm}
          disabled={
            loading ||
            saving ||
            availableBooks.length === 0 ||
            members.length === 0
          }
        >
          <Plus size={19} />
          Issue Book
        </button>
      </div>

      <div className="borrow-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="borrow-stat-card" key={stat.label}>
              <div className={`borrow-stat-icon ${stat.color}`}>
                <Icon size={25} />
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
        <div className="borrow-alert error">{error}</div>
      )}

      {success && (
        <div className="borrow-alert success">{success}</div>
      )}

      <div className="borrow-table-card">

        <div className="borrow-toolbar">
          <div className="borrow-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by book or member..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="borrow-filters">
            {["All", "Borrowed", "Returned", "Overdue"].map(
              (filter) => (
                <button
                  key={filter}
                  className={
                    statusFilter === filter ? "selected" : ""
                  }
                  onClick={() => setStatusFilter(filter)}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </div>

        <div className="borrow-table-wrapper">
          <table className="borrow-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Book</th>
                <th>Member</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="borrow-empty">
                    Loading borrow records...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="8" className="borrow-empty">
                    No borrow records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>#{record.id}</td>

                    <td>
                      <div className="borrow-book-name">
                        <div className="borrow-book-icon">
                          <BookOpen size={17} />
                        </div>
                        {record.bookName}
                      </div>
                    </td>

                    <td>{record.memberName}</td>
                    <td>{formatDate(record.issueDate)}</td>

                    <td className={isOverdue(record) ? "overdue-date" : ""}>
                      {formatDate(record.dueDate)}
                    </td>

                    <td>{formatDate(record.returnDate)}</td>

                    <td>
                      <span
                        className={`borrow-status ${
                          isOverdue(record)
                            ? "overdue"
                            : record.status === "RETURNED"
                            ? "returned"
                            : "borrowed"
                        }`}
                      >
                        {isOverdue(record)
                          ? "Overdue"
                          : record.status === "RETURNED"
                          ? "Returned"
                          : "Borrowed"}
                      </span>
                    </td>

                    <td>
                      <div className="borrow-actions">

                        {record.status === "BORROWED" && (
                          <>
                            <button
                              className="borrow-action extend"
                              title={
                                record.extensionUsed
                                  ? "Extension already used"
                                  : "Extend due date"
                              }
                              aria-label="Extend due date"
                              disabled={saving || record.extensionUsed}
                              onClick={() => openExtensionForm(record)}
                            >
                              <CalendarPlus size={17} />
                            </button>

                            <button
                              className="borrow-action return"
                              title="Return book"
                              aria-label="Return book"
                              disabled={saving}
                              onClick={() => handleReturn(record)}
                            >
                              <Undo2 size={17} />
                            </button>
                          </>
                        )}

                        {record.status === "RETURNED" && (
                          <>
                            <button
                              className="borrow-action archive"
                              title="Archive record"
                              aria-label="Archive record"
                              disabled={saving}
                              onClick={() => handleSoftDelete(record)}
                            >
                              <Archive size={17} />
                            </button>

                            <button
                              className="borrow-action delete"
                              title="Permanently delete record"
                              aria-label="Permanently delete record"
                              disabled={saving}
                              onClick={() => handleDelete(record)}
                            >
                              <Trash2 size={17} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="borrow-table-footer">
          Showing {filteredRecords.length} of {totalRecords} records
        </div>
      </div>

      {showIssueForm && (
        <div className="borrow-modal-overlay">
          <div className="borrow-modal" role="dialog" aria-modal="true">

            <div className="borrow-modal-header">
              <div>
                <h2>Issue Book</h2>
                <p>Create a new borrow record.</p>
              </div>

              <button
                className="borrow-close-btn"
                disabled={saving}
                onClick={() => setShowIssueForm(false)}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleIssueBook}>
              {formError && (
                <div className="borrow-alert error">{formError}</div>
              )}

              <div className="borrow-form-group">
                <label htmlFor="borrow-book">Select Book</label>
                <select
                  id="borrow-book"
                  value={bookId}
                  onChange={(e) => setBookId(e.target.value)}
                  required
                  disabled={saving}
                >
                  <option value="">Choose a book</option>

                  {availableBooks.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title} ({book.availableCopies} available)
                    </option>
                  ))}
                </select>
              </div>

              <div className="borrow-form-group">
                <label htmlFor="borrow-member">Select Member</label>
                <select
                  id="borrow-member"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  required
                  disabled={saving}
                >
                  <option value="">Choose a member</option>

                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="borrow-info">
                The issue date and due date are automatically
                assigned by the system. The standard borrowing
                period is 7 days.
              </div>

              <div className="borrow-modal-footer">
                <button
                  type="button"
                  className="borrow-cancel-btn"
                  disabled={saving}
                  onClick={() => setShowIssueForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="borrow-primary-btn"
                  disabled={saving}
                >
                  {saving ? "Issuing..." : "Issue Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {extensionRecord && (
        <div className="borrow-modal-overlay">
          <div className="borrow-modal" role="dialog" aria-modal="true">

            <div className="borrow-modal-header">
              <div>
                <h2>Extend Due Date</h2>
                <p>{extensionRecord.bookName}</p>
              </div>

              <button
                className="borrow-close-btn"
                disabled={saving}
                onClick={() => setExtensionRecord(null)}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleExtension}>

              {formError && (
                <div className="borrow-alert error">{formError}</div>
              )}

              <div className="borrow-info">
                Current due date: {formatDate(extensionRecord.dueDate)}
              </div>

              <div className="borrow-form-group">
                <label htmlFor="extension-days">Extension Days</label>

                <input
                  id="extension-days"
                  type="number"
                  min="1"
                  max="7"
                  step="1"
                  value={extendByDays}
                  onChange={(e) => setExtendByDays(e.target.value)}
                  required
                  disabled={saving}
                />
              </div>

              <div className="borrow-info">
                A borrow record can only be extended once,
                for a maximum of 7 days.
              </div>

              <div className="borrow-modal-footer">
                <button
                  type="button"
                  className="borrow-cancel-btn"
                  disabled={saving}
                  onClick={() => setExtensionRecord(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="borrow-primary-btn"
                  disabled={saving}
                >
                  {saving ? "Extending..." : "Extend Due Date"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default BorrowRecords;
