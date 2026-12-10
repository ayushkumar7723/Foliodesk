
import './RecentBorrowRecords.css';

function RecentBorrowRecords({
    records = [],
    loading = false,
    error = '',
    todayString
}) {

    const formatDate = (date) => {

        if (!date) return '—';

        return new Date(`${date}T00:00:00`)
            .toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
    };

    const getRecordStatus = (record) => {

        if (
            record.status === 'BORROWED' &&
            record.dueDate &&
            record.dueDate < todayString
        ) {
            return 'OVERDUE';
        }

        return record.status;
    };

    return (
        <div className="recent-records">

            <h2>Recent Borrow Records</h2>

            <div className="records-table-container">

                <table className="records-table">

                    <thead>
                        <tr>
                            <th>Book Title</th>
                            <th>Member Name</th>
                            <th>Issue Date</th>
                            <th>Due Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td
                                    colSpan="5"
                                    style={{
                                        textAlign: 'center',
                                        padding: '35px',
                                        color: '#64748b'
                                    }}
                                >
                                    Loading recent borrow records...
                                </td>
                            </tr>

                        ) : error ? (

                            <tr>
                                <td
                                    colSpan="5"
                                    style={{
                                        textAlign: 'center',
                                        padding: '35px',
                                        color: '#dc2626'
                                    }}
                                >
                                    Unable to load borrow records.
                                </td>
                            </tr>

                        ) : records.length === 0 ? (

                            <tr>
                                <td
                                    colSpan="5"
                                    style={{
                                        textAlign: 'center',
                                        padding: '35px',
                                        color: '#64748b'
                                    }}
                                >
                                    No borrow records found.
                                </td>
                            </tr>

                        ) : (

                            records.map((record) => {

                                const status = getRecordStatus(record);

                                return (

                                    <tr key={record.id}>

                                        <td>{record.bookName}</td>

                                        <td>{record.memberName}</td>

                                        <td>
                                            {formatDate(record.issueDate)}
                                        </td>

                                        <td>
                                            {formatDate(record.dueDate)}
                                        </td>

                                        <td>
                                            <span
                                                className={`record-status ${status.toLowerCase()}`}
                                            >
                                                {status}
                                            </span>
                                        </td>

                                    </tr>

                                );
                            })

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default RecentBorrowRecords;
