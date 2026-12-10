import './StatCard.css';

function StatCard({ title, value, icon, color, bgColor }) {
    return (
        <div className="stat-card">

            <div className="stat-card-header">
                <h3>{title}</h3>

                <div
                    className="stat-icon"
                    style={{
                        color: color,
                        backgroundColor: bgColor
                    }}
                >
                    {icon}
                </div>
            </div>

            <h2>{value}</h2>

        </div>
    );
}

export default StatCard;