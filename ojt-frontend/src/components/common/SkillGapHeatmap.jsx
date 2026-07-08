import React from 'react';

export const SkillGapHeatmap = ({ items = [] }) => {
  if (!items.length) return <div className="text-sm text-neutral-400 p-4">No data available for heatmap.</div>;

  // Group by user, then skill
  const users = [...new Set(items.map(i => i.user?.name || 'Unknown'))];
  const skills = [...new Set(items.map(i => i.skill_name))];

  const getHeatmapColor = (gapScore, isFlagged) => {
    if (!isFlagged) return 'bg-green-100 text-green-700 border-green-200';
    if (gapScore === 1) return 'bg-amber-100 text-amber-700 border-amber-200';
    if (gapScore >= 2) return 'bg-red-100 text-red-700 border-red-200';
    return 'bg-neutral-50 text-neutral-400 border-neutral-100';
  };

  const getCellData = (userName, skillName) => {
    const item = items.find(i => (i.user?.name || 'Unknown') === userName && i.skill_name === skillName);
    return item;
  };

  return (
    <div className="overflow-x-auto w-full border border-neutral-200 rounded-xl">
      <table className="w-full text-left text-xs border-collapse min-w-max">
        <thead>
          <tr className="bg-neutral-50 border-b border-neutral-200">
            <th className="p-3 font-bold text-neutral-600 sticky left-0 bg-neutral-50 z-10 border-r border-neutral-200">Employee</th>
            {skills.map(skill => (
              <th key={skill} className="p-3 font-bold text-neutral-600 border-r border-neutral-200 whitespace-nowrap">
                <div className="writing-mode-vertical tracking-wider">{skill}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user} className="border-b border-neutral-100 hover:bg-neutral-50">
              <td className="p-3 font-semibold text-neutral-800 sticky left-0 bg-white border-r border-neutral-200 z-10">
                {user}
              </td>
              {skills.map(skill => {
                const data = getCellData(user, skill);
                if (!data) return <td key={skill} className="p-3 border-r border-neutral-100 bg-neutral-50"></td>;

                return (
                  <td key={skill} className="p-1 border-r border-neutral-100 text-center">
                    <div className={`w-full h-10 rounded flex items-center justify-center font-bold border ${getHeatmapColor(data.gap_score, data.is_gap_flagged)}`}>
                      {data.trainer_rating}/{data.required_rating}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SkillGapHeatmap;
