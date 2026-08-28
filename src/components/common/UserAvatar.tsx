import React, { useState } from 'react';
import { User, UserRole } from '../../types';

interface UserAvatarProps {
  user?: Partial<User> | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showRoleBadge?: boolean;
}

const sizeClasses = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base font-bold',
  xl: 'w-20 h-20 text-xl font-black',
};

const getRoleColor = (role?: UserRole) => {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'bg-slate-900 text-teal-300 border-slate-700';
    case 'STUDENT':
      return 'bg-blue-600 text-white border-blue-400';
    case 'TEACHER':
      return 'bg-indigo-600 text-white border-indigo-400';
    case 'HOST_SUPERVISOR':
      return 'bg-amber-600 text-white border-amber-400';
    case 'CSI':
      return 'bg-teal-700 text-white border-teal-500';
    case 'PRINCIPAL':
      return 'bg-rose-700 text-white border-rose-500';
    default:
      return 'bg-slate-700 text-white border-slate-500';
  }
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  size = 'md',
  className = '',
  showRoleBadge = false,
}) => {
  const [imageError, setImageError] = useState(false);

  const name = user?.name || 'User';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'U';

  const hasValidAvatar = Boolean(user?.avatar && !imageError);
  const sizeClass = sizeClasses[size] || sizeClasses.md;
  const roleColorClass = getRoleColor(user?.role);

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {hasValidAvatar ? (
        <img
          src={user!.avatar}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className={`${sizeClass} rounded-full object-cover border border-slate-200/90 shadow-2xs`}
        />
      ) : (
        <div
          className={`${sizeClass} rounded-full flex items-center justify-center font-bold shadow-2xs border ${roleColorClass}`}
        >
          {initials}
        </div>
      )}

      {showRoleBadge && user?.role && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
            user.role === 'SUPER_ADMIN'
              ? 'bg-purple-600'
              : user.role === 'STUDENT'
              ? 'bg-blue-600'
              : 'bg-teal-600'
          }`}
          title={user.role}
        />
      )}
    </div>
  );
};
