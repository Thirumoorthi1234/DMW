import React from 'react';
import { Check, Clock } from 'lucide-react';

const workflowSteps = [
  { key: 'draft', label: 'Draft' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'consolidated', label: 'Consolidated' },
  { key: 'under_review', label: 'Trainer Review' },
  { key: 'sent_to_manager', label: 'Sent to Manager' },
  { key: 'manager_reviewed', label: 'Manager' },
  { key: 'sent_to_admin', label: 'Sent to Admin' },
  { key: 'admin_approved', label: 'Admin' },
  { key: 'framework_set', label: 'Framework Set' },
  { key: 'circulated', label: 'Circulated' },
  { key: 'sample_verified', label: 'Verified' },
  { key: 'completed', label: 'Completed' },
];

export const WorkflowStepper = ({ currentStatus }) => {
  const currentIndex = workflowSteps.findIndex(s => s.key === currentStatus);
  const idx = currentIndex === -1 ? 0 : currentIndex;
  const isLastStep = idx === workflowSteps.length - 1;

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-y-6 items-start justify-between">
        {workflowSteps.map((step, index) => {
          const isCompleted = index < idx || (index === idx && isLastStep);
          const isCurrent = index === idx && !isLastStep;

          return (
            <div key={step.key} className="flex flex-col items-center gap-2" style={{ minWidth: '4.5rem', flex: '1 1 auto', maxWidth: '6rem' }}>
              {/* Circle */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 shrink-0 ${
                  isCompleted
                    ? 'bg-green-500 text-white shadow-md shadow-green-500/30'
                    : isCurrent
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/30 ring-4 ring-orange-100'
                    : 'bg-neutral-100 text-neutral-400 border border-neutral-200'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4" />
                ) : isCurrent ? (
                  <Clock className="w-4 h-4" />
                ) : (
                  <span className="text-xs font-bold">{index + 1}</span>
                )}
              </div>

              {/* Label */}
              <span
                className={`text-center text-[9px] font-bold uppercase tracking-wide leading-tight ${
                  isCompleted ? 'text-green-600' : isCurrent ? 'text-orange-500' : 'text-neutral-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowStepper;
