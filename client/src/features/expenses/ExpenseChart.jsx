import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/formatters.js';

const COLORS = [
  '#66FCF1', // Electric Cyan (primary)
  '#45A29E', // Secondary Cyan
  '#C5C6C7', // Cool Silver Grey
  '#38bdf8', // Sky Blue
  '#4b6b82', // Steel Blue Slate
  '#94a3b8', // Slate
  '#334155', // Deep Charcoal Blue
];

export default function ExpenseChart({ data = [] }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-gray-500">
        No expense data available for visualization
      </div>
    );
  }

  return (
    <div className="w-full h-64 flex flex-col items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={4}
            dataKey="amount"
            nameKey="category"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="#0B0C10"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="bg-[#0B0C10]/95 border border-[#45A29E]/40 p-2.5 rounded-xl shadow-xl text-xs">
                    <p className="font-semibold text-white">{item.category}</p>
                    <p className="text-[#66FCF1] font-medium mt-0.5">
                      {formatCurrency(item.amount)}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend list */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-2 px-2">
        {data.map((item, index) => (
          <div key={item.category} className="flex items-center gap-1.5 text-xs text-gray-400">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span>{item.category}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

