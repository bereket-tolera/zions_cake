import React, { useEffect, useState, useCallback } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { getReport, getAllBranches } from '../services/api';

const PIE_COLORS = ['#f0c040', '#58d68d', '#e8a0a8', '#e74c3c', '#a569bd', '#d4a843'];

function getDefaultDates() {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 30);
    return {
        from: from.toISOString().slice(0, 10),
        to: to.toISOString().slice(0, 10),
    };
}

function ReportsManager() {
    const defaults = getDefaultDates();
    const [from, setFrom] = useState(defaults.from);
    const [to, setTo] = useState(defaults.to);
    const [branchId, setBranchId] = useState('');
    const [branches, setBranches] = useState([]);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        getAllBranches().then((r) => setBranches(r.data)).catch(() => {});
    }, []);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = { from, to };
            if (branchId) params.branchId = branchId;
            const res = await getReport(params);
            setReport(res.data);
        } catch {
            setError('Failed to load report.');
        } finally {
            setLoading(false);
        }
    }, [from, to, branchId]);

    useEffect(() => { load(); }, [load]);

    const fmt = (n) => (n ?? 0).toLocaleString();
    const fmtMoney = (n) => `${(n ?? 0).toFixed(2)}`;

    const exportCSV = () => {
        if (!report?.dailyRevenue) return;
        const rows = [['Date', 'Orders', 'Revenue'], ...report.dailyRevenue.map(d => [d.date, d.orders, d.revenue])];
        const csv = rows.map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'report.csv'; a.click();
        URL.revokeObjectURL(url);
    };

    // Build pie data from report status counts
    const pieData = report ? [
        { name: 'Pending', value: report.pendingOrders || 0 },
        { name: 'Completed', value: report.completedOrders || 0 },
        { name: 'Cancelled', value: report.cancelledOrders || 0 },
        { name: 'Other', value: Math.max(0, (report.totalOrders || 0) - (report.pendingOrders || 0) - (report.completedOrders || 0) - (report.cancelledOrders || 0)) },
    ].filter(d => d.value > 0) : [];

    // Format daily revenue for bar chart
    const barData = report?.dailyRevenue?.map(d => ({
        date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: parseFloat(d.revenue) || 0,
        orders: d.orders || 0,
    })) || [];

    return (
        <div className="manager">
            <div className="filter-bar" style={{ flexWrap: 'wrap', gap: '14px' }}>
                <label>From:</label>
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="date-input" />
                <label>To:</label>
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="date-input" />
                <label>Branch:</label>
                <select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                    <option value="">All Branches</option>
                    {branches.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                </select>
                <button className="btn-primary" onClick={load} disabled={loading}>
                    {loading ? 'Loading…' : 'Generate Report'}
                </button>
                {report && (
                    <>
                        <button className="btn-secondary" onClick={() => window.print()}>🖨 Print</button>
                        <button className="btn-secondary" onClick={exportCSV} disabled={!report?.dailyRevenue?.length}>⬇ Export CSV</button>
                    </>
                )}
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {report && (
                <>
                    {/* Summary Cards */}
                    <div className="stats-grid" style={{ marginBottom: '28px' }}>
                        <div className="stat-card" style={{ borderTopColor: '#e8a87c' }}>
                            <div className="stat-icon" style={{ background: '#e8a87c18' }}>📦</div>
                            <div className="stat-info">
                                <div className="stat-value">{fmt(report.totalOrders)}</div>
                                <div className="stat-label">Total Orders</div>
                            </div>
                        </div>
                        <div className="stat-card" style={{ borderTopColor: '#5c2d1a' }}>
                            <div className="stat-icon" style={{ background: '#5c2d1a18' }}>💰</div>
                            <div className="stat-info">
                                <div className="stat-value">{fmtMoney(report.totalRevenue)}</div>
                                <div className="stat-label">Total Revenue</div>
                            </div>
                        </div>
                        <div className="stat-card" style={{ borderTopColor: '#f0c040' }}>
                            <div className="stat-icon" style={{ background: '#f0c04018' }}>⏳</div>
                            <div className="stat-info">
                                <div className="stat-value">{fmt(report.pendingOrders)}</div>
                                <div className="stat-label">Pending</div>
                            </div>
                        </div>
                        <div className="stat-card" style={{ borderTopColor: '#58d68d' }}>
                            <div className="stat-icon" style={{ background: '#58d68d18' }}>✅</div>
                            <div className="stat-info">
                                <div className="stat-value">{fmt(report.completedOrders)}</div>
                                <div className="stat-label">Completed</div>
                            </div>
                        </div>
                        <div className="stat-card" style={{ borderTopColor: '#c0392b' }}>
                            <div className="stat-icon" style={{ background: '#c0392b18' }}>❌</div>
                            <div className="stat-info">
                                <div className="stat-value">{fmt(report.cancelledOrders)}</div>
                                <div className="stat-label">Cancelled</div>
                            </div>
                        </div>
                        <div className="stat-card" style={{ borderTopColor: '#c9956a' }}>
                            <div className="stat-icon" style={{ background: '#c9956a18' }}>🎂</div>
                            <div className="stat-info">
                                <div className="stat-value">{fmt(report.totalCakeRequests)}</div>
                                <div className="stat-label">Cake Requests</div>
                            </div>
                        </div>
                    </div>

                    {/* Charts Row */}
                    {(barData.length > 0 || pieData.length > 0) && (
                        <div style={{ display: 'grid', gridTemplateColumns: pieData.length > 0 ? '2fr 1fr' : '1fr', gap: '24px', marginBottom: '32px' }}>
                            {/* Bar Chart — Daily Revenue */}
                            {barData.length > 0 && (
                                <div className="report-chart-card">
                                    <h3 className="report-section-title" style={{ marginBottom: '16px' }}>Daily Revenue</h3>
                                    <ResponsiveContainer width="100%" height={260}>
                                        <BarChart data={barData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#eddcc8" />
                                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b3a4e' }} />
                                            <YAxis tick={{ fontSize: 11, fill: '#6b3a4e' }} />
                                            <Tooltip
                                                contentStyle={{ background: '#fdf8f2', border: '1px solid #eddcc8', borderRadius: '10px', fontFamily: 'Outfit, sans-serif' }}
                                                formatter={(value, name) => [name === 'revenue' ? `$${value.toFixed(2)}` : value, name === 'revenue' ? 'Revenue' : 'Orders']}
                                            />
                                            <Bar dataKey="revenue" fill="#4a1942" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Pie Chart — Order Status */}
                            {pieData.length > 0 && (
                                <div className="report-chart-card">
                                    <h3 className="report-section-title" style={{ marginBottom: '16px' }}>Order Status</h3>
                                    <ResponsiveContainer width="100%" height={260}>
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={55}
                                                outerRadius={90}
                                                paddingAngle={3}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ background: '#fdf8f2', border: '1px solid #eddcc8', borderRadius: '10px', fontFamily: 'Outfit, sans-serif' }}
                                            />
                                            <Legend wrapperStyle={{ fontSize: '0.8rem', fontFamily: 'Outfit, sans-serif' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Daily Revenue Table */}
                    {report.dailyRevenue && report.dailyRevenue.length > 0 && (
                        <div className="report-section">
                            <h3 className="report-section-title">Daily Revenue Details</h3>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Orders</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.dailyRevenue.map((d, i) => (
                                        <tr key={i}>
                                            <td>{new Date(d.date).toLocaleDateString()}</td>
                                            <td>{fmt(d.orders)}</td>
                                            <td>{fmtMoney(d.revenue)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* By Branch */}
                    {report.byBranch && report.byBranch.length > 0 && (
                        <div className="report-section">
                            <h3 className="report-section-title">By Branch</h3>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Branch</th>
                                        <th>Orders</th>
                                        <th>Cake Requests</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.byBranch.map((b) => (
                                        <tr key={b.branchId}>
                                            <td>{b.branchName}</td>
                                            <td>{fmt(b.orders)}</td>
                                            <td>{fmt(b.cakeRequests)}</td>
                                            <td>{fmtMoney(b.revenue)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Top Items */}
                    {report.topItems && report.topItems.length > 0 && (
                        <div className="report-section">
                            <h3 className="report-section-title">Top Items</h3>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th>Count</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.topItems.map((item, i) => (
                                        <tr key={i}>
                                            <td>{item.name}</td>
                                            <td>{fmt(item.count)}</td>
                                            <td>{fmtMoney(item.revenue)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default ReportsManager;
