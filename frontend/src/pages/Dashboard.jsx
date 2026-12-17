import { ConnectorSettings } from '../components/ConnectorSettings.jsx';
import { CopyLink } from '../components/ui/CopyLink.jsx';
import { ArrowRight } from 'lucide-react';

export function Dashboard({ account }) {
  return (
    <section className="wrap py-14">
      <ConnectorSettings connectors={account.connectors} />
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <a href="/templates" className="btn">
          {account.draft ? 'Choose template' : 'Start building'} <ArrowRight />
        </a>
        {account.draft && (
          <a href="/editor" className="underline">
            Edit portfolio
          </a>
        )}
        {account.published && (
          <>
            <CopyLink slug={account.slug} />
            <a href={'/' + account.slug} className="underline">
              View live ↗
            </a>
          </>
        )}
      </div>
    </section>
  );
}
