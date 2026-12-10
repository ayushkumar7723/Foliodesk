
import { useState, useEffect, useCallback } from "react";

import {
    Users,
    UserCheck,
    UserX,
    UserRound,
    Plus,
    Search,
    Pencil,
    Archive,
    RotateCcw,
    Trash2,
    X,
    SearchX
} from "lucide-react";

import {
    getAllMembers,
    createMember,
    updateMember,
    softDeleteMember,
    restoreMember,
    deleteMember
} from "../services/memberService";

import "./Members.css";

function Members() {

    const [members, setMembers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingMember, setEditingMember] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phoneNo: ""
    });

    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);
    const [processing, setProcessing] = useState(false);

    // Fetch all members from backend

    const fetchMembers = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const response = await getAllMembers();

            setMembers(response.data);

        } catch (err) {

            console.error("Failed to fetch members:", err);

            setError("Unable to load members.");

        } finally {

            setLoading(false);

        }

    }, []);

    useEffect(() => {

        fetchMembers();

    }, [fetchMembers]);


    // Member statistics

    const totalMembers = members.length;

    const activeMembers = members.filter(
        (member) => member.deleted === false
    ).length;

    const inactiveMembers = members.filter(
        (member) => member.deleted === true
    ).length;


    // Search and filter members

    const filteredMembers = members.filter((member) => {

        const search = searchTerm.trim().toLowerCase();

        const matchesSearch =
            (member.name ?? "").toLowerCase().includes(search) ||
            (member.email ?? "").toLowerCase().includes(search) ||
            String(member.phoneNo ?? "").includes(search) ||
            String(member.id).includes(search);

        const matchesStatus =
            statusFilter === "All" ||
            (statusFilter === "Active" && member.deleted === false) ||
            (statusFilter === "Inactive" && member.deleted === true);

        return matchesSearch && matchesStatus;

    });


    // Extract backend error message

    const getErrorMessage = (err, fallback) => {

        const data = err.response?.data;

        if (typeof data === "string") {
            return data;
        }

        if (data?.fieldErrors) {
            return Object.values(data.fieldErrors).join(" ");
        }

        return data?.message || fallback;

    };


    // Format joining date

    const formatDate = (date) => {

        if (!date) return "—";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "—";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };


    // Open Add Member form

    const handleAddMember = () => {

        setEditingMember(null);

        setFormData({
            name: "",
            email: "",
            phoneNo: ""
        });

        setFormError("");
        setActionError("");
        setSuccessMessage("");
        setShowForm(true);

    };


    // Open Edit Member form

    const handleEditMember = (member) => {

        setEditingMember(member);

        setFormData({
            name: member.name ?? "",
            email: member.email ?? "",
            phoneNo: member.phoneNo ?? ""
        });

        setFormError("");
        setActionError("");
        setSuccessMessage("");
        setShowForm(true);

    };


    // Close form

    const handleCloseForm = () => {

        setShowForm(false);
        setEditingMember(null);
        setFormError("");

        setFormData({
            name: "",
            email: "",
            phoneNo: ""
        });

    };


    // Handle input changes

    const handleInputChange = (e) => {

        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

        setFormError("");

    };


    // Create or update member

    const handleSaveMember = async (e) => {

        e.preventDefault();

        if (saving) return;

        const name = formData.name.trim();
        const email = formData.email.trim();
        const phoneNo = formData.phoneNo.trim();

        if (!name || !email || !phoneNo) {

            setFormError("All fields are required.");
            return;

        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            setFormError("Please enter a valid email address.");
            return;

        }

        const phonePattern = /^[6-9]\d{9}$/;

        if (!phonePattern.test(phoneNo)) {

            setFormError(
                "Please enter a valid 10-digit Indian mobile number."
            );

            return;

        }

        const duplicateEmail = members.some(
            (member) =>
                (member.email ?? "").toLowerCase() === email.toLowerCase() &&
                member.id !== editingMember?.id
        );

        if (duplicateEmail) {

            setFormError("A member with this email already exists.");
            return;

        }

        try {

            setSaving(true);
            setFormError("");

            const memberData = {
                name,
                email,
                phoneNo
            };

            if (editingMember) {

                await updateMember(
                    editingMember.id,
                    memberData
                );

                setSuccessMessage("Member updated successfully.");

            } else {

                await createMember(memberData);

                setSearchTerm("");
                setStatusFilter("All");

                setSuccessMessage("Member added successfully.");

            }

            handleCloseForm();

            await fetchMembers();

        } catch (err) {

            setFormError(
                getErrorMessage(err, "Unable to save member.")
            );

        } finally {

            setSaving(false);

        }

    };


    // Deactivate member

    const handleDeactivateMember = async (member) => {

        if (processing) return;

        const confirmed = window.confirm(
            `Are you sure you want to deactivate "${member.name}"?`
        );

        if (!confirmed) return;

        try {

            setProcessing(true);
            setActionError("");
            setSuccessMessage("");

            await softDeleteMember(member.id);

            setSuccessMessage("Member deactivated successfully.");

            await fetchMembers();

        } catch (err) {

            setActionError(
                getErrorMessage(
                    err,
                    "Unable to deactivate member."
                )
            );

        } finally {

            setProcessing(false);

        }

    };


    // Restore member

    const handleRestoreMember = async (member) => {

        if (processing) return;

        const confirmed = window.confirm(
            `Are you sure you want to restore "${member.name}"?`
        );

        if (!confirmed) return;

        try {

            setProcessing(true);
            setActionError("");
            setSuccessMessage("");

            await restoreMember(member.id);

            setSuccessMessage("Member restored successfully.");

            await fetchMembers();

        } catch (err) {

            setActionError(
                getErrorMessage(
                    err,
                    "Unable to restore member."
                )
            );

        } finally {

            setProcessing(false);

        }

    };


    // Permanently delete member

    const handleDeleteMember = async (member) => {

        if (processing) return;

        if (!member.deleted) {

            setActionError(
                "Deactivate the member before permanently deleting."
            );

            return;

        }

        const confirmed = window.confirm(
            `Permanently delete "${member.name}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {

            setProcessing(true);
            setActionError("");
            setSuccessMessage("");

            await deleteMember(member.id);

            setSuccessMessage("Member permanently deleted.");

            await fetchMembers();

        } catch (err) {

            setActionError(
                getErrorMessage(
                    err,
                    "Unable to delete member. Borrow records may exist."
                )
            );

        } finally {

            setProcessing(false);

        }

    };


    return (

        <div className="members-page">

            {/* Page Header */}

            <div className="members-header">

                <div>

                    <h1>Members Management</h1>

                    <p>
                        Manage library members and their membership status.
                    </p>

                </div>

                <button
                    type="button"
                    className="add-member-btn"
                    onClick={handleAddMember}
                    disabled={loading || processing || Boolean(error)}
                >

                    <Plus size={20} />

                    Add Member

                </button>

            </div>


            {/* Summary Cards */}

            <div className="member-stats">

                <div className="member-stat-card">

                    <div className="member-stat-icon total-member-icon">
                        <Users size={28} />
                    </div>

                    <div>

                        <p>Total Members</p>

                        <h2>
                            {loading || error ? "—" : totalMembers}
                        </h2>

                    </div>

                </div>


                <div className="member-stat-card">

                    <div className="member-stat-icon active-member-icon">
                        <UserCheck size={28} />
                    </div>

                    <div>

                        <p>Active Members</p>

                        <h2>
                            {loading || error ? "—" : activeMembers}
                        </h2>

                    </div>

                </div>


                <div className="member-stat-card">

                    <div className="member-stat-icon inactive-member-icon">
                        <UserX size={28} />
                    </div>

                    <div>

                        <p>Inactive Members</p>

                        <h2>
                            {loading || error ? "—" : inactiveMembers}
                        </h2>

                    </div>

                </div>

            </div>


            {/* Success Message */}

            {successMessage && (

                <div className="member-success-message" role="status">

                    <span>{successMessage}</span>

                    <button
                        type="button"
                        aria-label="Close success message"
                        onClick={() => setSuccessMessage("")}
                    >
                        <X size={18} />
                    </button>

                </div>

            )}


            {/* Backend Error Message */}

            {actionError && (

                <div className="member-action-error" role="alert">

                    <span>{actionError}</span>

                    <button
                        type="button"
                        aria-label="Close error message"
                        onClick={() => setActionError("")}
                    >
                        <X size={18} />
                    </button>

                </div>

            )}


            {/* Search and Status Filter */}

            <div className="members-toolbar">

                <div className="member-search">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Search by name, email or phone..."
                        aria-label="Search members"
                        value={searchTerm}
                        onChange={(e) =>
                            setSearchTerm(e.target.value)
                        }
                    />

                </div>


                <div className="member-status-filter">

                    {["All", "Active", "Inactive"].map((status) => (

                        <button
                            type="button"
                            key={status}
                            aria-pressed={statusFilter === status}
                            className={
                                statusFilter === status
                                    ? "member-filter-btn selected"
                                    : "member-filter-btn"
                            }
                            onClick={() => setStatusFilter(status)}
                        >

                            {status}

                        </button>

                    ))}

                </div>

            </div>


            {/* Members Table */}

            <div className="members-table-card">

                <div className="members-table-header">

                    <h2>
                        {statusFilter === "All"
                            ? "All Members"
                            : `${statusFilter} Members`}
                    </h2>

                    {!loading && !error && (

                        <span>
                            {filteredMembers.length} members found
                        </span>

                    )}

                </div>


                {loading ? (

                    <div className="member-state-message">
                        Loading members...
                    </div>

                ) : error ? (

                    <div className="member-state-message">

                        <p className="member-error" role="alert">
                            {error}
                        </p>

                        <button
                            type="button"
                            className="add-member-btn"
                            onClick={fetchMembers}
                        >
                            Retry
                        </button>

                    </div>

                ) : filteredMembers.length === 0 ? (

                    <div className="member-empty-state">

                        <SearchX size={45} />

                        <h3>No members found</h3>

                        <p>
                            Add a new member or try a different search.
                        </p>

                    </div>

                ) : (

                    <div className="members-table-wrapper">

                        <table className="members-table">

                            <thead>

                                <tr>

                                    <th>Member ID</th>
                                    <th>Member Name</th>
                                    <th>Email Address</th>
                                    <th>Phone Number</th>
                                    <th>Joined Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredMembers.map((member) => (

                                    <tr key={member.id}>

                                        <td>#{member.id}</td>

                                        <td>

                                            <div className="member-name-cell">

                                                <div className="member-avatar">
                                                    <UserRound size={19} />
                                                </div>

                                                <strong>
                                                    {member.name}
                                                </strong>

                                            </div>

                                        </td>

                                        <td>{member.email}</td>

                                        <td>{member.phoneNo}</td>

                                        <td>
                                            {formatDate(member.createdAt)}
                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    member.deleted
                                                        ? "member-inactive-badge"
                                                        : "member-active-badge"
                                                }
                                            >

                                                <span className="member-status-dot" />

                                                {member.deleted
                                                    ? "Inactive"
                                                    : "Active"}

                                            </span>

                                        </td>


                                        <td>

                                            <div className="member-actions">

                                                {!member.deleted ? (

                                                    <>

                                                        <button
                                                            type="button"
                                                            className="member-edit-btn"
                                                            title="Edit member"
                                                            aria-label={`Edit ${member.name}`}
                                                            disabled={processing}
                                                            onClick={() =>
                                                                handleEditMember(member)
                                                            }
                                                        >

                                                            <Pencil size={18} />

                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="member-deactivate-btn"
                                                            title="Deactivate member"
                                                            aria-label={`Deactivate ${member.name}`}
                                                            disabled={processing}
                                                            onClick={() =>
                                                                handleDeactivateMember(member)
                                                            }
                                                        >

                                                            <Archive size={18} />

                                                        </button>

                                                    </>

                                                ) : (

                                                    <>

                                                        <button
                                                            type="button"
                                                            className="member-restore-btn"
                                                            title="Restore member"
                                                            aria-label={`Restore ${member.name}`}
                                                            disabled={processing}
                                                            onClick={() =>
                                                                handleRestoreMember(member)
                                                            }
                                                        >

                                                            <RotateCcw size={18} />

                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="member-delete-btn"
                                                            title="Permanently delete member"
                                                            aria-label={`Delete ${member.name}`}
                                                            disabled={processing}
                                                            onClick={() =>
                                                                handleDeleteMember(member)
                                                            }
                                                        >

                                                            <Trash2 size={18} />

                                                        </button>

                                                    </>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>


            {/* Add and Edit Member Modal */}

            {showForm && (

                <div className="member-modal-overlay">

                    <div
                        className="member-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="member-form-title"
                    >

                        <div className="member-modal-header">

                            <h2 id="member-form-title">

                                {editingMember
                                    ? "Edit Member"
                                    : "Add New Member"}

                            </h2>

                            <button
                                type="button"
                                className="member-close-btn"
                                aria-label="Close form"
                                disabled={saving}
                                onClick={handleCloseForm}
                            >

                                <X size={22} />

                            </button>

                        </div>


                        <form onSubmit={handleSaveMember}>

                            <div className="member-form-group">

                                <label htmlFor="memberName">
                                    Full Name
                                </label>

                                <input
                                    id="memberName"
                                    type="text"
                                    name="name"
                                    placeholder="Enter full name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    disabled={saving}
                                    required
                                    autoFocus
                                />

                            </div>


                            <div className="member-form-group">

                                <label htmlFor="memberEmail">
                                    Email Address
                                </label>

                                <input
                                    id="memberEmail"
                                    type="email"
                                    name="email"
                                    placeholder="Enter email address"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    disabled={saving}
                                    required
                                />

                            </div>


                            <div className="member-form-group">

                                <label htmlFor="memberPhone">
                                    Phone Number
                                </label>

                                <input
                                    id="memberPhone"
                                    type="tel"
                                    name="phoneNo"
                                    placeholder="Enter 10-digit mobile number"
                                    value={formData.phoneNo}
                                    onChange={handleInputChange}
                                    maxLength={10}
                                    disabled={saving}
                                    required
                                />

                            </div>


                            {formError && (

                                <p className="member-form-error" role="alert">
                                    {formError}
                                </p>

                            )}


                            <div className="member-modal-footer">

                                <button
                                    type="button"
                                    className="member-cancel-btn"
                                    onClick={handleCloseForm}
                                    disabled={saving}
                                >

                                    Cancel

                                </button>


                                <button
                                    type="submit"
                                    className="member-save-btn"
                                    disabled={saving}
                                >

                                    {saving
                                        ? "Saving..."
                                        : editingMember
                                            ? "Save Changes"
                                            : "Add Member"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Members;
