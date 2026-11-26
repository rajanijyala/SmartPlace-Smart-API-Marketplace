import { Link } from 'react-router-dom';
import { ArrowRight, Star, TrendingUp, Building2 } from 'lucide-react';

const CATEGORY_COLORS = {
  Weather: 'bg-sky-50 text-sky-700 border-sky-200',
  Payment: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Maps: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Artificial Intelligence': 'bg-blue-50 text-blue-800 border-blue-200',
  Authentication: 'bg-slate-100 text-slate-800 border-slate-300',
  News: 'bg-amber-50 text-amber-800 border-amber-200',
  Finance: 'bg-teal-50 text-teal-700 border-teal-200',
  Communication: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  Education: 'bg-violet-50 text-violet-700 border-violet-200',
  'Social Media': 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function ApiCard({ api, badgeText, reasonText }) {
  const categoryClass =
    CATEGORY_COLORS[api.category] || 'bg-blue-50 text-blue-700 border-blue-200';

  return (
    <div className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryClass}`}
          >
            {api.category}
          </span>
          <div className="flex items-center gap-1.5">
            {api.isSampleDemo && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                Demo API
              </span>
            )}
            {badgeText && (
              <span className="rounded-full bg-blue-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {badgeText}
              </span>
            )}
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-blue-700">
          {api.name}
        </h3>

        <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Building2 className="h-3.5 w-3.5 text-slate-400" />
          <span>{api.provider}</span>
          <span className="text-slate-300">•</span>
          <span>{api.version || 'v1.0'}</span>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {api.shortDescription || api.description}
        </p>

        {reasonText && (
          <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs font-medium text-blue-900">
            {reasonText}
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-4 flex items-center justify-between text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {Number(api.rating || 4.5).toFixed(1)}
            <span className="font-normal text-slate-400">({api.ratingCount || 0})</span>
          </span>
          <span className="inline-flex items-center gap-1 text-slate-600">
            <TrendingUp className="h-3.5 w-3.5 text-blue-600" />
            {(api.popularity || 0).toLocaleString()} hits
          </span>
        </div>

        <Link
          to={`/apis/${api._id}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          View Details
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
