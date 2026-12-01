import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import styles from "./TaskPerformanceChart.module.css";

function TaskPerformanceChart({ tasks }) {
  const data = [
    {
      name: "Pending",
      value: tasks.filter((task) => task.status === "Pending").length,
    },
    {
      name: "In Progress",
      value: tasks.filter((task) => task.status === "In Progress").length,
    },
    {
      name: "Completed",
      value: tasks.filter((task) => task.status === "Completed").length,
    },
  ];

  const totalTasks = tasks.length;

  const colors = ["#f59e0b", "#3b82f6", "#22c55e"];

  function renderPercentage({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }) {
    if (percent === 0) return null;

    const radius = innerRadius + (outerRadius - innerRadius) / 2;
    const radians = (-midAngle * Math.PI) / 180;
    const x = cx + radius * Math.cos(radians);
    const y = cy + radius * Math.sin(radians);

    return (
      <text
        x={x}
        y={y}
        fill="#ffffff"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight={600}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  }

  return (
    <div className={styles.chartContainer}>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={110}
              innerRadius={65}
              paddingAngle={3}
              label={renderPercentage}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index]} />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>

        <div className={styles.chartCenter}>
          <h2>{totalTasks}</h2>
          <p>Total Tasks</p>
        </div>
      </div>
    </div>
  );
}

export default TaskPerformanceChart;
