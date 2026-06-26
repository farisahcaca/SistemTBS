"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement,
  Filler
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import styles from './DashboardCharts.module.css';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ChartDataProps {
  data: {
    dailyStats: { date: string; tonase: number; nilai: number }[];
    topSuppliers: { name: string; tonase: number }[];
  }
}

// Common options for modern minimalist look
const commonOptions = {
  maintainAspectRatio: false,
  responsive: true,
  plugins: {
    tooltip: {
      backgroundColor: 'rgba(44, 53, 33, 0.9)', // Dark moss transparent
      titleColor: '#ffffff',
      bodyColor: '#e6ead8',
      titleFont: { family: "'Outfit', sans-serif", size: 13, weight: 600 },
      bodyFont: { family: "'Outfit', sans-serif", size: 13 },
      padding: 14,
      cornerRadius: 12,
      displayColors: false, // Cleaner tooltip without color boxes
      callbacks: {
        label: function(context: any) {
          let label = context.dataset.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed.y !== null && !context.dataset.label.includes('Tonase')) {
            label += new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(context.parsed.y || context.parsed.x);
          } else {
            label += context.parsed.y !== undefined ? context.parsed.y : context.parsed.x;
          }
          return label;
        }
      }
    },
    legend: {
      display: false, // Hide legend for a cleaner look
    }
  },
  interaction: {
    mode: 'index',
    intersect: false,
  },
  scales: {
    y: {
      border: { display: false },
      grid: {
        color: 'rgba(210, 217, 196, 0.6)', // Slightly darker grid
        drawTicks: false,
        borderDash: [5, 5], 
      },
      ticks: {
        color: '#111827', // Black / very dark gray
        font: { family: "'Outfit', sans-serif", size: 13, weight: 600 }, // Larger & bolder
        padding: 12,
        maxTicksLimit: 6,
      }
    },
    x: {
      border: { display: false },
      grid: {
        display: false, 
      },
      ticks: {
        color: '#111827', // Black / very dark gray
        font: { family: "'Outfit', sans-serif", size: 13, weight: 600 }, // Larger & bolder
        padding: 12,
      }
    }
  }
};

export default function DashboardCharts({ data }: ChartDataProps) {
  const dates = data.dailyStats.map(d => d.date);
  const formattedDates = dates.map(dateStr => {
    try {
      return format(new Date(dateStr), 'd MMM', { locale: localeId }); // Shorter date format
    } catch {
      return dateStr;
    }
  });

  const tonase = data.dailyStats.map(d => d.tonase / 1000); // in tons
  const nilai = data.dailyStats.map(d => d.nilai);

  const tonaseChartData = {
    labels: formattedDates,
    datasets: [
      {
        label: 'Tonase (Ton)',
        data: tonase,
        fill: true,
        backgroundColor: 'rgba(85, 107, 47, 0.1)', // Light moss fill
        borderColor: '#556b2f', // Moss green
        borderWidth: 3,
        tension: 0.45, // Very smooth curve
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#556b2f',
        pointBorderWidth: 3,
        pointRadius: 0, // Hide points by default for a clean line
        pointHoverRadius: 6,
        pointHitRadius: 20, // Easy to hover
      }
    ]
  };

  const nilaiChartData = {
    labels: formattedDates,
    datasets: [
      {
        label: 'Nilai Buah',
        data: nilai,
        backgroundColor: '#8a9e75', // Light moss
        hoverBackgroundColor: '#556b2f', // Dark moss
        borderRadius: 8, // Fully rounded top
        borderSkipped: false,
        maxBarThickness: 28, // Thicker bars
      }
    ]
  };

  const topSuppliersData = {
    labels: data.topSuppliers.map(s => s.name),
    datasets: [
      {
        label: 'Tonase (Kg)',
        data: data.topSuppliers.map(s => s.tonase),
        backgroundColor: [
          '#556b2f', // Primary moss
          '#658354', // Medium moss
          '#8a9e75', // Light moss
          '#a3b890', // Paler moss
          '#c5cfb2', // Very light moss
        ],
        hoverBackgroundColor: '#3b4231', // Dark earth
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 28, // Thicker horizontal bars
      }
    ]
  };

  return (
    <div className={styles.chartsGrid}>
      <div className={styles.chartCard}>
        <h3 className={styles.chartTitle}>Grafik Tonase per Hari (Ton)</h3>
        <div className={styles.chartWrapper}>
          <Line data={tonaseChartData} options={commonOptions as any} />
        </div>
      </div>
      
      <div className={styles.chartCard}>
        <h3 className={styles.chartTitle}>Grafik Nilai Buah per Hari (Rp)</h3>
        <div className={styles.chartWrapper}>
          <Bar data={nilaiChartData} options={commonOptions as any} />
        </div>
      </div>

      <div className={styles.chartCard}>
        <h3 className={styles.chartTitle}>Supplier Tonase Terbesar</h3>
        <div className={styles.chartWrapper}>
          <Bar 
            data={topSuppliersData} 
            options={{ 
              ...commonOptions,
              indexAxis: 'y', 
              plugins: {
                ...commonOptions.plugins,
                legend: { display: false }
              },
              scales: {
                x: commonOptions.scales.y, // Swap grid styles for horizontal bar
                y: { ...commonOptions.scales.x, grid: { display: false } }
              }
            } as any} 
          />
        </div>
      </div>
    </div>
  );
}
