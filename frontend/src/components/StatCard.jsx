function StatCard({ title, value, icon, color, subtitle }) {
  const Icon = icon

  return (
    <div
      className="bg-white rounded-2xl border
      border-slate-200 p-5 shadow-sm
      hover:shadow-md transition-shadow"
    >

      <div className="flex justify-between items-start gap-3">

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-3 break-words">
            {value}
          </h2>
        </div>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={23} />
        </div>

      </div>

      <p className="text-xs text-slate-400 mt-4">
        {subtitle}
      </p>

    </div>
  )
}

export default StatCard