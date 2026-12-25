import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/formatters.js';
import { assignSeriesColors, CHART_THEME } from '../../utils/chartColors.js';

export default function ExpenseChart({ data = [] }) {
  const totalAmount = useMemo(
    () => data.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [data]
  );

  const segmentColors = useMemo(
    () => assignSeriesColors(data, 'category'),
    [data]
  );

  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-[#C5C6C7]/70">
        No expense data available for visualization
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full h-60">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={92}
              paddingAngle={3}
              dataKey="amount"
              nameKey="category"
              stroke={CHART_THEME.segmentStroke}
              strokeWidth={2.5}
              isAnimationActive={true}
              animationDuration={650}
              animationEasing="ease-out"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${entry.category}-${index}`}
                  fill={segmentColors[index]}
                  className="outline-none transition-opacity duration-200 hover:opacity-90"
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const item = payload[0].payload;
                const idx = data.findIndex((d) => d.category === item.category);
                const swatch = segmentColors[idx >= 0 ? idx : 0];
                const amount = Number(item.amount) || 0;
                const percent =
                  totalAmount > 0 ? ((amount / totalAmount) * 100).toFixed(1) : '0.0';

                return (
                  <div
                    className="rounded-xl px-3.5 py-2.5 shadow-2xl shadow-black/60 backdrop-blur-md text-xs min-w-[155px]"
                    style={{
                      backgroundColor: CHART_THEME.tooltipBg,
                      border: `1px solid ${CHART_THEME.tooltipBorder}`,
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: swatch }}
                      />
                      <p className="font-semibold text-white truncate">
                        {item.category}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 pl-4">
                      <span className="font-semibold text-white">
                        {formatCurrency(amount)}
                      </span>
                      <span
                        className="font-medium tabular-nums"
                        style={{ color: swatch }}
                      >
                        {percent}%
                      </span>
                    </div>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* High-contrast legend matched 1:1 with chart segments */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 mt-3 px-2">
        {data.map((item, index) => (
          <div
            key={item.category}
            className="flex items-center gap-2 text-xs font-medium text-white/90"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: segmentColors[index] }}
            />
            <span>{item.category}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

