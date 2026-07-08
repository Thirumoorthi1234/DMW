import React from 'react';
import { Star } from 'lucide-react';

export const SkillRatingInput = ({ value = 0, onChange, disabled = false, max = 5 }) => {
  return (
    <div className="flex items-center gap-1">
      {[...Array(max)].map((_, i) => {
        const rating = i + 1;
        const isActive = rating <= value;
        
        let activeColor = 'text-green-500';
        if (value <= 2) activeColor = 'text-red-500';
        else if (value === 3) activeColor = 'text-amber-500';

        return (
          <button
            key={i}
            type="button"
            disabled={disabled}
            onClick={() => onChange && onChange(rating)}
            className={`p-1 transition-all duration-200 hover:scale-110 focus:outline-none ${
              disabled ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            <Star
              className={`w-5 h-5 transition-colors duration-200 ${
                isActive ? `${activeColor} fill-current` : 'text-neutral-200'
              }`}
            />
          </button>
        );
      })}
      <span className="ml-2 text-xs font-bold text-neutral-500 w-4">
        {value > 0 ? value : '-'}
      </span>
    </div>
  );
};

export default SkillRatingInput;
