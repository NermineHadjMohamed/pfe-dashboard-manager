import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';

// Register necessary components for Chart.js
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const Dashboard = () => {
    const [trs, setTrs] = useState(null);
    const [performance, setPerformance] = useState(null);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [trsResponse, performanceResponse, statisticsResponse] = await Promise.all([
                    fetch('http://localhost:3001/api/trs'),
                    fetch('http://localhost:3001/api/performance'),
                    fetch('http://localhost:3001/api/statistics'),
                ]);

                if (!trsResponse.ok || !performanceResponse.ok || !statisticsResponse.ok) {
                    throw new Error('Error fetching data');
                }

                const trsData = await trsResponse.json();
                const performanceData = await performanceResponse.json();
                const statisticsData = await statisticsResponse.json();

                setTrs(trsData.trs);
                setPerformance(performanceData);
                setStatistics(statisticsData);
            } catch (error) {
                console.error('Error fetching data:', error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div style={styles.loading}>Loading...</div>;
    }

    // Data for the chart
    const chartData = {
        labels: ['Total Products', 'Total Orders Completed', 'Total Agents', 'Total Materials', 'Total NFC Tags'],
        datasets: [
            {
                label: 'Statistics',
                data: [
                    statistics?.totalProducts || 0,
                    statistics?.totalOrdersCompleted || 0,
                    statistics?.totalAgents || 0,
                    statistics?.totalMaterials || 0,
                    statistics?.totalNfcTags || 0,
                ],
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            },
        ],
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.header}>Production Dashboard</h2>
            {error ? (
                <h3 style={styles.error}>{`Error: ${error}`}</h3>
            ) : (
                <>
                    <div style={styles.metricCard}>
                        <h3>Total Resource Effectiveness (TRS)</h3>
                        <p style={styles.metricValue}>{trs !== null ? trs.toFixed(2) : 0}%</p>
                    </div>
                    <h3 style={styles.subHeader}>Performance Metrics:</h3>
                    <ul style={styles.list}>
                        <li>Availability: {performance?.availability.toFixed(2)}%</li>
                        <li>Total Orders: {performance?.totalOrders}</li>
                    </ul>
                    <h3 style={styles.subHeader}>Statistics:</h3>
                    <ul style={styles.list}>
                        <li>Total Products: {statistics?.totalProducts}</li>
                        <li>Total Orders Completed: {statistics?.totalOrdersCompleted}</li>
                        <li>Total Agents: {statistics?.totalAgents}</li>
                        <li>Total Materials: {statistics?.totalMaterials}</li>
                        <li>Total NFC Tags: {statistics?.totalNfcTags}</li>
                    </ul>
                    {/* Title for the chart */}
                    <h3 style={styles.chartTitle}>Statistics Chart:</h3>
                    <div style={styles.chartContainer}>
                        <Bar data={chartData} options={{ responsive: true }} />
                    </div>
                </>
            )}
        </div>
    );
};

// Inline styles for the dashboard
const styles = {
    container: {
        padding: '20px',
        maxWidth: '1200px',
        margin: '0 auto',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
    },
    header: {
        textAlign: 'center',
        color: '#333',
        marginBottom: '20px',
        fontSize: '2.5em',
    },
    error: {
        color: '#d9534f',
        textAlign: 'center',
    },
    loading: {
        textAlign: 'center',
        fontSize: '20px',
        color: '#666',
    },
    metricCard: {
        backgroundColor: '#e1f5fe',
        borderRadius: '8px',
        padding: '15px',
        textAlign: 'center',
        margin: '10px 0',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    },
    metricValue: {
        fontSize: '2.0em',
        fontWeight: 'bold',
        color: '#00796b',
    },
    list: {
        padding: '0 20px',
        listStyleType: 'none',
    },
    subHeader: {
        color: '#555',
        marginTop: '20px',
    },
    chartContainer: {
        marginTop: '20px',
        width: '100%',
        height: '400px',
    },
    chartTitle: {
        textAlign: 'center',
        fontSize: '1.8em',
        color: '#333',
        marginTop: '20px',
        marginBottom: '10px',
        whiteSpace: 'nowrap', // Prevent text from wrapping
        overflow: 'hidden', // Ensures overflow is hidden
        textOverflow: 'ellipsis', // Adds ellipsis for overflow text
    },
};

export default Dashboard;
