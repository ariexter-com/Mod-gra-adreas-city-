/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BadgeCheck } from 'lucide-react';

interface VerifiedOwnerBadgeProps {
  showLabel?: boolean;
  label?: string;
  size?: 'xs' | 'sm' | 'md';
  title?: string;
}

const VerifiedOwnerBadge: React.FC<VerifiedOwnerBadgeProps> = ({
  showLabel = false,
  label = 'Owner',
  size = 'sm',
  title = 'Owner / Admin Terverifikasi',
}) => {
  const iconCls =
    size === 'xs'
      ? 'w-3.5 h-3.5'
      : size === 'md'
        ? 'w-4.5 h-4.5'
        : 'w-4 h-4';

  return (
    <span
      title={title}
      className="inline-flex items-center gap-1 shrink-0 select-none"
    >
      <BadgeCheck
        className={`${iconCls} text-emerald-400 fill-emerald-500/20 drop-shadow-[0_0_6px_rgba(16,185,129,0.55)]`}
        aria-label={title}
      />
      {showLabel && (
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
          {label}
        </span>
      )}
    </span>
  );
};

export default VerifiedOwnerBadge;
