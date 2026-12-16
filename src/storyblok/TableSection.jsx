import { storyblokEditable } from "@storyblok/react";

const TableSection = ({ blok }) => {
  const headers = (blok.table?.thead ?? []).map((head) => head.value).filter(Boolean);
  const label = headers.length ? `Table: ${headers.join(", ")}` : "Table";

  return (
    <section {...storyblokEditable(blok)}>
      {/* Focusable, labelled scroll region: keyboard users can scroll a table
          that's wider than the screen (WCAG 2.1.1). */}
      <div
        className="overflow-x-auto bg-white rounded-xl shadow-lg"
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        <table className="w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              {(blok.table?.thead ?? []).map((head) => (
                <th
                  key={head._uid}
                  scope="col"
                  className="px-6 py-4 text-left text-sm font-semibold text-gray-600"
                >
                  {head.value}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {(blok.table?.tbody ?? []).map((row) => (
              <tr key={row._uid} className="hover:bg-gray-50">
                {(row.body ?? []).map((col) => (
                  // Plain text: React escapes it, so HTML typed into a cell is
                  // shown as text instead of running in visitors' browsers.
                  <td key={col._uid} className="px-6 py-4 text-gray-600">
                    {col.value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default TableSection;
