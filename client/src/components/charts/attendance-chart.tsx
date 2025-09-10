import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

interface AttendanceChartProps {
  data?: Array<{ month: string; attendance: number }>;
  className?: string;
}

export default function AttendanceChart({ data, className }: AttendanceChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  const defaultData = [
    { month: "Jan", attendance: 85 },
    { month: "Feb", attendance: 88 },
    { month: "Mar", attendance: 82 },
    { month: "Apr", attendance: 90 },
    { month: "May", attendance: 87 },
    { month: "Jun", attendance: 89 },
  ];

  const chartData = data || defaultData;

  useEffect(() => {
    if (!chartRef.current) return;

    const ctx = chartRef.current.getContext("2d");
    if (!ctx) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new Chart(ctx, {
      type: "line",
      data: {
        labels: chartData.map(item => item.month),
        datasets: [{
          label: "Attendance %",
          data: chartData.map(item => item.attendance),
          borderColor: "hsl(221.2 83.2% 53.3%)",
          backgroundColor: "hsla(221.2, 83.2%, 53.3%, 0.1)",
          tension: 0.4,
          fill: true,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: {
              color: "hsl(214.3 31.8% 91.4%)",
            },
            ticks: {
              color: "hsl(215.4 16.3% 46.9%)",
            }
          },
          x: {
            grid: {
              color: "hsl(214.3 31.8% 91.4%)",
            },
            ticks: {
              color: "hsl(215.4 16.3% 46.9%)",
            }
          }
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [chartData]);

  return (
    <div className={className} data-testid="attendance-chart">
      <canvas ref={chartRef} />
    </div>
  );
}
