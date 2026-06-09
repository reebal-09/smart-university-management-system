const sanitizeNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
};

const hasVisibleData = (data = []) => data.some((item) => sanitizeNumber(item.value) > 0);

const EmptyChart = ({ message = 'No chart data available yet.' }) => (
    <div className="chart-empty-state">
        <div className="chart-empty-icon">✨</div>
        <div>{message}</div>
    </div>
);

export const LineChartCard = ({ title, description, data = [], suffix = '', secondaryLabel = 'records' }) => {
    const width = 640;
    const height = 260;
    const padding = { top: 28, right: 28, bottom: 46, left: 52 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const points = data.map((item) => ({ ...item, value: sanitizeNumber(item.value), secondaryValue: sanitizeNumber(item.secondaryValue) }));
    const hasData = hasVisibleData(points);
    const maxValue = Math.max(100, ...points.map((item) => item.value));

    const getX = (index) => {
        if (points.length <= 1) return padding.left + chartWidth / 2;
        return padding.left + (index * chartWidth) / (points.length - 1);
    };

    const getY = (value) => padding.top + chartHeight - (value / maxValue) * chartHeight;
    const polyline = points.map((item, index) => `${getX(index)},${getY(item.value)}`).join(' ');

    return (
        <div className="chart-card dashboard-glow-card">
            <div className="chart-card-header">
                <div>
                    <h5>{title}</h5>
                    <p>{description}</p>
                </div>
                <span className="chart-pill">Line</span>
            </div>
            {!hasData ? (
                <EmptyChart message="Attendance data will appear after records are marked." />
            ) : (
                <div className="chart-svg-wrap">
                    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
                        <defs>
                            <linearGradient id="attendanceFill" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="currentColor" stopOpacity="0.25" />
                                <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
                            </linearGradient>
                        </defs>
                        {[0, 25, 50, 75, 100].map((tick) => {
                            const y = getY(tick);
                            return (
                                <g key={tick} className="chart-grid-line">
                                    <line x1={padding.left} x2={width - padding.right} y1={y} y2={y} />
                                    <text x={padding.left - 12} y={y + 4} textAnchor="end">{tick}{suffix}</text>
                                </g>
                            );
                        })}
                        {points.length > 1 && (
                            <polygon
                                className="line-chart-fill"
                                points={`${padding.left},${padding.top + chartHeight} ${polyline} ${width - padding.right},${padding.top + chartHeight}`}
                            />
                        )}
                        <polyline className="line-chart-line" points={polyline} />
                        {points.map((item, index) => (
                            <g key={`${item.label}-${index}`} className="line-chart-point">
                                <circle cx={getX(index)} cy={getY(item.value)} r="6" />
                                <title>{`${item.label}: ${item.value}${suffix} (${item.secondaryValue} ${secondaryLabel})`}</title>
                            </g>
                        ))}
                        {points.map((item, index) => (
                            <text key={`${item.label}-label-${index}`} className="chart-x-label" x={getX(index)} y={height - 16} textAnchor="middle">
                                {item.label}
                            </text>
                        ))}
                    </svg>
                </div>
            )}
        </div>
    );
};

export const BarChartCard = ({ title, description, data = [], suffix = '', compact = false }) => {
    const items = data.map((item) => ({ ...item, value: sanitizeNumber(item.value) }));
    const hasData = hasVisibleData(items);
    const maxValue = Math.max(1, ...items.map((item) => item.value));

    return (
        <div className="chart-card dashboard-glow-card">
            <div className="chart-card-header">
                <div>
                    <h5>{title}</h5>
                    <p>{description}</p>
                </div>
                <span className="chart-pill">Bars</span>
            </div>
            {!hasData ? (
                <EmptyChart />
            ) : (
                <div className={`bar-chart-list ${compact ? 'bar-chart-compact' : ''}`}>
                    {items.map((item, index) => {
                        const width = Math.max(4, (item.value / maxValue) * 100);
                        return (
                            <div className="bar-chart-row" key={`${item.label}-${index}`}>
                                <div className="bar-chart-label">{item.label}</div>
                                <div className="bar-track" aria-label={`${item.label}: ${item.value}${suffix}`}>
                                    <div className="bar-fill" style={{ width: `${width}%` }} />
                                </div>
                                <div className="bar-chart-value">{item.value}{suffix}</div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export const CircularProgressCard = ({ title, description, percentage = 0 }) => {
    const value = Math.max(0, Math.min(100, sanitizeNumber(percentage)));
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (value / 100) * circumference;

    return (
        <div className="chart-card dashboard-glow-card circular-chart-card">
            <div className="chart-card-header">
                <div>
                    <h5>{title}</h5>
                    <p>{description}</p>
                </div>
                <span className="chart-pill">Gauge</span>
            </div>
            <div className="circle-chart-wrap">
                <svg viewBox="0 0 150 150" role="img" aria-label={`${title}: ${value}%`}>
                    <circle className="circle-chart-bg" cx="75" cy="75" r={radius} />
                    <circle
                        className="circle-chart-progress"
                        cx="75"
                        cy="75"
                        r={radius}
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                    />
                    <text className="circle-chart-text" x="75" y="80" textAnchor="middle">{value}%</text>
                </svg>
            </div>
        </div>
    );
};
