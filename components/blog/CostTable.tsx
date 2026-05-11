type Props = {
  title?: string;
  headers: string[];
  rows: string[][];
};

export default function CostTable({ title, headers, rows }: Props) {
  return (
    <div className="my-8 overflow-x-auto">
      {title && (
        <h4 className="text-sm font-bold text-navy mb-3 font-display">
          {title}
        </h4>
      )}
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-navy text-white">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-4 py-3 text-left font-semibold first:rounded-tl-lg last:rounded-tr-lg"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr
              key={ri}
              className={`border-b border-gray-100 ${
                ri % 2 === 0 ? "bg-white" : "bg-gray-50"
              } hover:bg-orange/[0.04] transition-colors`}
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={`px-4 py-3 ${
                    cell.startsWith("**")
                      ? "font-bold text-navy"
                      : "text-gray-700"
                  }`}
                >
                  {cell.replace(/\*\*/g, "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
