function StatCard({ title, value, color }) {
  return (
    <div className={`rounded-xl p-5 shadow-sm ${color}`}>
      <h3 className="text-sm font-medium text-gray-600">
        {title}
      </h3>

      <p className="mt-3 text-2xl font-bold text-gray-800">
        {value}
      </p>
    </div>
  );
}

export default StatCard;