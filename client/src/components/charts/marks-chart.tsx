import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

interface MarksChartProps {
  data?: Array<{ subject: string; marks: number; maxMarks?: number }>;
  className?: string;
}

export default function MarksChart({ data, className }: MarksChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  const defaultData = [
    { subject: "Math", marks: 85, maxMarks: 100 },
    { subject: "Physics", marks: 78, maxMarks: 100 },
    { subject: "Programming", marks: 92, maxMarks: 100 },
    { subject: "Database", marks: 88, maxMarks: 100 },
    { subject: "Networks", marks: 81, maxMarks: 100 },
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
      type: "bar",
      data: {
        labels: chartData.map(item => item.subject),
        datasets: [{
          label: "Marks",
          data: chartData.map(item => item.marks),
          backgroundColor: [
            "hsl(12 76% 61%)",
            "hsl(173 58% 39%)",
            "hsl(197 37% 24%)",
            "hsl(43 74% 66%)",
            "hsl(27 87% 67%)"
          ]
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
    <div className={className} data-testid="marks-chart">
      <canvas ref={chartRef} />
    </div>
  );
}
