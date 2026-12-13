"use client"

import * as React from "react"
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
} from "recharts"

import { formatPrice } from "@/lib/api"
import {
  chartColor,
  type DonutDatum,
  type SeriesDatum,
} from "@/lib/dashboard-metrics"

const emptySubscribe = () => () => {}

function useIsHydrated() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
}

type ValueKind = "count" | "currency"

function formatMetric(value: number, kind: ValueKind) {
  return kind === "currency" ? formatPrice(value) : String(value)
}

function ChartTooltip({
  active,
  payload,
  label,
  valueKind = "count",
}: {
  active?: boolean
  payload?: ReadonlyArray<{
    name?: string
    value?: number | string
    color?: string
    payload?: { name?: string; label?: string }
  }>
  label?: string | number
  valueKind?: ValueKind
}) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const first = payload[0]
  const raw = Number(first.value ?? 0)
  const title =
    label !== undefined && label !== ""
      ? String(label)
      : (first.payload?.name ?? first.name ?? "")

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      {title ? <p className="font-medium">{title}</p> : null}
      <p className="mt-0.5 font-semibold text-brand">
        {formatMetric(Number.isFinite(raw) ? raw : 0, valueKind)}
      </p>
    </div>
  )
}

function ChartCard({
  title,
  description,
  isEmpty,
  emptyMessage,
  children,
}: {
  title: string
  description: string
  isEmpty: boolean
  emptyMessage: string
  children: React.ReactNode
}) {
  const hydrated = useIsHydrated()

  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>

      {isEmpty ? (
        <div className="flex h-56 items-center justify-center rounded-lg border border-dashed bg-muted/25 px-4 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : !hydrated ? (
        <div className="h-56 animate-pulse rounded-lg bg-muted/50" />
      ) : (
        children
      )}
    </section>
  )
}

export function StatusDonutChart({
  title,
  description,
  data,
  emptyMessage = "No records yet.",
}: {
  title: string
  description: string
  data: DonutDatum[]
  emptyMessage?: string
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const nonZero = data.filter((item) => item.value > 0)

  return (
    <ChartCard
      title={title}
      description={description}
      isEmpty={total === 0}
      emptyMessage={emptyMessage}
    >
      <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={3}
                stroke="none"
              >
                {nonZero.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={entry.color ?? chartColor(index)}
                  />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip valueKind="count" />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="space-y-2 text-xs sm:min-w-40">
          {data.map((entry, index) => {
            const pct = total > 0 ? Math.round((entry.value / total) * 100) : 0
            return (
              <li
                key={entry.name}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: entry.color ?? chartColor(index),
                    }}
                  />
                  {entry.name}
                </span>
                <span className="font-semibold tabular-nums">
                  {entry.value}{" "}
                  <span className="font-normal text-muted-foreground">
                    ({pct}%)
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </ChartCard>
  )
}

export function ActivityBarChart({
  title,
  description,
  data,
  valueKind = "count",
  emptyMessage = "No activity to display yet.",
}: {
  title: string
  description: string
  data: SeriesDatum[]
  valueKind?: ValueKind
  emptyMessage?: string
}) {
  const hasValues = data.some((entry) => entry.value > 0)

  return (
    <ChartCard
      title={title}
      description={description}
      isEmpty={data.length === 0 || !hasValues}
      emptyMessage={emptyMessage}
    >
      <div className="h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              tick={{ fill: "var(--muted-foreground)" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              fontSize={11}
              allowDecimals={valueKind === "currency"}
              tick={{ fill: "var(--muted-foreground)" }}
              tickFormatter={(val: number) =>
                valueKind === "currency" ? `$${val}` : String(val)
              }
            />
            <Tooltip
              cursor={{ fill: "var(--muted)", opacity: 0.45 }}
              content={<ChartTooltip valueKind={valueKind} />}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={42}>
              {data.map((entry, index) => (
                <Cell
                  key={entry.label}
                  fill={entry.color ?? chartColor(index)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function RevenueAreaChart({
  title,
  description,
  data,
  color = "var(--chart-1)",
  emptyMessage = "No revenue recorded yet.",
}: {
  title: string
  description: string
  data: SeriesDatum[]
  color?: string
  emptyMessage?: string
}) {
  const gradientId = React.useId()
  const hasValues = data.some((entry) => entry.value > 0)

  return (
    <ChartCard
      title={title}
      description={description}
      isEmpty={data.length === 0 || !hasValues}
      emptyMessage={emptyMessage}
    >
      <div className="h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.35} />
                <stop offset="95%" stopColor={color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              tick={{ fill: "var(--muted-foreground)" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              fontSize={11}
              tick={{ fill: "var(--muted-foreground)" }}
              tickFormatter={(val: number) => `$${val}`}
            />
            <Tooltip content={<ChartTooltip valueKind="currency" />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
