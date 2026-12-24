import React from 'react';

const STAMP_STYLES = {
  P1: 'text-[#DF9C97] border-[#B86B66]/70 bg-[#B86B66]/15',
  P2: 'text-[#E0BA83] border-[#C2975B]/70 bg-[#C2975B]/15',
  P3: 'text-[#9BC4A9] border-[#638D72]/70 bg-[#638D72]/15',
};

export default function PriorityStamp({ priority = 'P3', precautionary = false, size = 'sm' }) {
  const tier = precautionary ? 'P1' : priority;
  const colorClasses = STAMP_STYLES[tier] || STAMP_STYLES.P3;
  const sizeClasses =
    size === 'md'
      ? 'px-2.5 py-1 text-[11px] tracking-[0.12em]'
      : 'px-2 py-0.5 text-[10px] tracking-[0.1em]';

  return (
    <span
      className={`inline-flex items-center rounded-[5px] border font-mono font-semibold uppercase leading-none whitespace-nowrap ${colorClasses} ${sizeClasses}`}
    >
      {precautionary ? 'PRECAUTIONARY P1' : tier}
    </span>
  );
}
