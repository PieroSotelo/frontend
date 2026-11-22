import React  from 'react';

/**
 * @param {{
 *   title: string,
 *   count: string | number,
 *   icon: import('lucide-react').LucideIcon,
 *   iconBg: string,
 *   borderColor?: string,
 *   isAlert?: boolean
 * }} props
 */
export const KpiCard = ({ title, count, icon: Icon, iconBg, borderColor, isAlert }) => {
    return (
        <div className = { `bg-white rounded-xl p-5 shadow-sm border flex items-center justify-between ${
            borderColor ? borderColor : 'border-gray-100'} ${isAlert ? 'bg-[#fef3c7]/30' : ''}`}
            >
                <div className="space-y-2">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                        {title}
                    </span>
                    <span className="text-3xl font-extrabold text-gray-900">{count}</span>
                </div>

                <div className={`p-3 rounded-xl flex items-center justify-center ${iconBg}`}>
                    <Icon size={24} className="text-gray-800" />
                </div>
            </div>
    );
};