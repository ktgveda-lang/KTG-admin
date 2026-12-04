import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CHART_COLORS = ["#174D32", "#397A50", "#68A379", "#B89242", "#DC2626"];

export function RevenueAreaChart({ data = [] }) {
  const formatted = data.map((item, idx) => ({
    name: item.label || item.month || item._id || `#${idx + 1}`,
    revenue: Number(item.revenue || item.total || 0),
    orders: Number(item.orders || item.count || 0),
  }));

  if (!formatted.length) {
    return (
      <p className="py-16 text-center text-xs text-[#4A5D52]">
        No revenue data recorded yet.
      </p>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={formatted} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="ktgRevGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#174D32" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#174D32" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E1" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#4A5D52" }} />
          <YAxis tick={{ fontSize: 11, fill: "#4A5D52" }} />
          <Tooltip
            formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Revenue"]}
            contentStyle={{ borderRadius: 12, borderColor: "#DCE5D8", fontSize: 12 }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#174D32"
            strokeWidth={2.5}
            fill="url(#ktgRevGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrdersStatusPieChart({ byStatus = {} }) {
  const entries = Object.entries(byStatus)
    .filter(([, count]) => Number(count) > 0)
    .map(([status, count]) => ({
      name: status.replace(/_/g, " "),
      value: Number(count),
    }));

  if (!entries.length) {
    return (
      <p className="py-16 text-center text-xs text-[#4A5D52]">
        No order status data yet.
      </p>
    );
  }

  return (
    <div className="h-64 w-full flex flex-col items-center">
      <ResponsiveContainer width="100%" height="80%">
        <PieChart>
          <Pie
            data={entries}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={48}
            outerRadius={76}
            paddingAngle={3}
          >
            {entries.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#DCE5D8", fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap justify-center gap-3 text-[11px] text-[#4A5D52]">
        {entries.map((e, i) => (
          <span key={e.name} className="inline-flex items-center gap-1.5 capitalize">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
            />
            {e.name} ({e.value})
          </span>
        ))}
      </div>
    </div>
  );
}

export function TopProductsBarChart({ products = [] }) {
  const formatted = products.map((p) => ({
    name: (p.name || p.productName || "Product").slice(0, 18),
    sold: Number(p.totalSold || p.unitsSold || p.quantity || 0),
    revenue: Number(p.totalRevenue || p.revenue || 0),
  }));

  if (!formatted.length) {
    return (
      <p className="py-16 text-center text-xs text-[#4A5D52]">
        No product sales data yet.
      </p>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formatted} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E1" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#4A5D52" }} />
          <YAxis tick={{ fontSize: 11, fill: "#4A5D52" }} />
          <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#DCE5D8", fontSize: 12 }} />
          <Bar dataKey="sold" name="Units Sold" fill="#397A50" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
