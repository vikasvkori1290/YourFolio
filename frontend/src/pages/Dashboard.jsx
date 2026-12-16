import { CopyLink } from '../components/ui/CopyLink.jsx';
import { ArrowRight } from 'lucide-react';
import { Portfolio } from '../components/Portfolio.jsx';
import { sample } from '../data/portfolio.js';

export function Dashboard({ account }) {
  return (
    <section className="wrap py-14">
      <h2>My portfolio</h2>
      <div className="grid md:grid-cols-2 gap-12 mt-8">
        <div className="shadow-xl">
          <Portfolio draft={account.draft || sample} mini />
        </div>
        <div>
          <h3 className="text-3xl font-bold">
            {account.draft?.name || 'Create your first portfolio'}
          </h3>
          <p className="my-5">
            {account.published
              ? 'Published'
              : account.draft
                ? 'Private draft'
                : 'Upload a resume or start from scratch.'}
          </p>
          <a href="/editor" className="btn">
            {account.draft ? 'Edit portfolio' : 'Start building'} <ArrowRight />
          </a>{' '}
          {account.published && (
            <div className="mt-5 flex gap-4 items-center">
              <CopyLink slug={account.slug} />
              <a href={'/' + account.slug} className="underline">
                View live ↗
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
