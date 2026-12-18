import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Banknote, ArrowUpRight } from 'lucide-react';
import { Job } from '../types';
import { formatSalaryRange } from '../salary';
import { Badge } from '../../../components/ui/Badge';

interface JobCardProps {
  job: Job;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const salary = formatSalaryRange(job);
  const company = job.companyName || 'Company not specified';

  return (
    <article className="group relative flex min-w-0 flex-col justify-between rounded-[2rem] bg-surface p-6 transition-shadow duration-500 hover:shadow-[0_30px_60px_-25px_rgb(11_14_18/0.35)] sm:p-7">
      <div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-action font-display text-lg font-medium text-on-action transition-colors duration-500 group-hover:bg-ember-500 group-hover:text-brand-950"
            >
              {company.charAt(0)}
            </span>
            <span className="truncate font-medium">{company}</span>
          </span>
          <Badge status={job.status} />
        </div>

        <h3 className="mt-6 text-2xl font-medium leading-tight tracking-tight wrap-anywhere">
          {/* The link covers the whole card */}
          <Link to={`/jobs/${job.id}`} className="after:absolute after:inset-0 after:rounded-[2rem]">
            {job.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-ink-600">{job.description}</p>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
          {job.location && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-ember-700" />
              {job.location}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Briefcase className="h-4 w-4 text-ember-700" />
            {job.employmentType} {job.workMode ? `• ${job.workMode}` : ''}
          </span>
          {salary && (
            <span className="flex items-center gap-1.5 font-semibold">
              <Banknote className="h-4 w-4 text-ember-700" />
              {salary}
            </span>
          )}
        </div>

        {job.skills && job.skills.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill, idx) => (
              <span key={idx} className="rounded-full bg-mist-100 px-3 py-1 text-sm">
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && <span className="px-1 py-1 text-sm text-ink-500">+{job.skills.length - 4} more</span>}
          </div>
        )}
      </div>

      <div className="mt-7 flex items-center justify-between border-t border-mist-200 pt-4">
        <span className="text-sm text-ink-500">
          Posted {job.publishedAtUtc ? new Date(job.publishedAtUtc).toLocaleDateString() : 'Recently'}
        </span>
        <span
          aria-hidden="true"
          className="grid h-11 w-11 place-items-center rounded-full bg-mist-100 transition-all duration-500 group-hover:rotate-45 group-hover:bg-action group-hover:text-on-action"
        >
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>
    </article>
  );
};
