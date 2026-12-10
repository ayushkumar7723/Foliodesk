
import { useState, useEffect, useCallback } from 'react';

import './Dashboard.css';
import StatCard from '../components/StatCard';
import RecentBorrowRecords from '../components/RecentBorrowRecords';

import {
    BookOpen,
    Users,
    BookCopy,
    Library,
    Clock,
    RefreshCw
} from 'lucide-react';

import { getAllBooks } from '../services/bookService';
import { getAllMembers } from '../services/memberService';
import { getAllBorrowRecords } from '../services/borrowRecordService';

function Dashboard() {

    const [books, setBooks] = useState([]);
    const [members, setMembers] = useState([]);
    const [records, setRecords] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboardData = useCallback(async () => {

        setLoading(true);
        setError('');

        try {

            const [
                bookResponse,
                memberResponse,
                borrowResponse
            ] = await Promise.all([
                getAllBooks(),
                getAllMembers(),
                getAllBorrowRecords()
            ]);

            setBooks(bookResponse.data);
            setMembers(memberResponse.data);
            setRecords(borrowResponse.data.data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Failed to load dashboard data.'
            );

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const totalBookCopies = books.reduce(
        (total, book) => total + book.totalCopies,
        0
    );

    const availableCopies = books.reduce(
        (total, book) => total + book.availableCopies,
        0
    );

    const borrowedCopies = totalBookCopies - availableCopies;

    const totalMembers = members.length;

    const today = new Date();
    const todayString =
        today.getFullYear() +
        '-' +
        String(today.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(today.getDate()).padStart(2, '0');

    const overdueCount = records.filter(
        (record) =>
            record.status === 'BORROWED' &&
            record.dueDate &&
            record.dueDate < todayString
    ).length;

    const recentRecords = [...records]
        .sort((a, b) =>
            (b.issueDate || '').localeCompare(a.issueDate || '') ||
            b.id - a.id
        )
        .slice(0, 5);

    const displayValue = (value) =>
        loading || error ? '—' : value;

    return (
        <div className="dashboard">

            <div className="dashboard-header">

                <div>
                    <h1>Dashboard</h1>

                    <p>
                        Welcome to Foliodesk. Here's your library overview.
                    </p>
                </div>

                <button
                    className="dashboard-refresh-btn"
                    onClick={fetchDashboardData}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? 'dashboard-spinning' : ''}
                    />

                    {loading ? 'Refreshing...' : 'Refresh'}
                </button>

            </div>

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            <div className="dashboard-cards">

                <StatCard
                    title="Total Book Copies"
                    value={displayValue(totalBookCopies)}
                    icon={<BookOpen size={24} />}
                    color="#2563eb"
                    bgColor="#dbeafe"
                />

                <StatCard
                    title="Active Members"
                    value={displayValue(totalMembers)}
                    icon={<Users size={24} />}
                    color="#9333ea"
                    bgColor="#f3e8ff"
                />

                <StatCard
                    title="Borrowed Copies"
                    value={displayValue(borrowedCopies)}
                    icon={<BookCopy size={24} />}
                    color="#ea580c"
                    bgColor="#ffedd5"
                />

                <StatCard
                    title="Available Copies"
                    value={displayValue(availableCopies)}
                    icon={<Library size={24} />}
                    color="#16a34a"
                    bgColor="#dcfce7"
                />

            </div>

            <div className="dashboard-overdue">

                <div className="dashboard-overdue-icon">
                    <Clock size={24} />
                </div>

                <div className="dashboard-overdue-content">

                    <h3>Overdue Books</h3>

                    <p>
                        {loading
                            ? 'Checking overdue books...'
                            : error
                                ? 'Overdue information unavailable.'
                                : overdueCount === 0
                                    ? 'All borrowed books are within their due dates.'
                                    : `${overdueCount} borrowed book(s) require attention.`
                        }
                    </p>

                </div>

                <span className="dashboard-overdue-count">
                    {displayValue(overdueCount)}
                </span>

            </div>

            <RecentBorrowRecords
                records={recentRecords}
                loading={loading}
                error={error}
                todayString={todayString}
            />

        </div>
    );
}

export default Dashboard;
