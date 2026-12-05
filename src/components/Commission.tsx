'use client';
import { useState } from 'react';
import { FiCopy, FiMail, FiCheck } from 'react-icons/fi';
import { FaXTwitter, FaInstagram } from 'react-icons/fa6';
import { site } from '@content/site';
import { useCustomize } from './Personalize';

const kinds = ['Discord bot', 'MediaWiki', 'Website', 'Frontend/UI', 'Automation or integration', 'Technical question'];

export function Commission() {
  const { name } = useCustomize();
  const [kind, setKind] = useState(kinds[0]);
  const [details, setDetails] = useState('');
  const [when, setWhen] = useState('');
  const [status, setStatus] = useState<'' | 'copied' | 'blocked'>('');
  const opening = kind === 'Technical question' ? 'I have a technical question.' : 'I’d like to ask about a development commission.';
  const message = `Hi ${name}! ${opening}\n\nTopic: ${kind}\nDetails: ${details.trim() || '(describe what you need)'}\nTimeline: ${when.trim() || 'flexible'}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setStatus('copied'); }
    catch { setStatus('blocked'); }
  };
  const edit = (set: (v: string) => void) => (v: string) => { set(v); setStatus(''); };

  return (
    <div className="commission">
      <form onSubmit={(e) => { e.preventDefault(); copy(); }}>
        <fieldset>
          <legend>What is it about?</legend>
          <div className="chips">
            {kinds.map((k) => (
              <label key={k}><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => edit(setKind)(k)} /><span>{k}</span></label>
            ))}
          </div>
        </fieldset>
        <label className="field">Details<textarea rows={4} maxLength={800} value={details} onChange={(e) => edit(setDetails)(e.target.value)} placeholder="What should it do? Which server, wiki or site?" /></label>
        <label className="field">Timeline<input value={when} maxLength={80} onChange={(e) => edit(setWhen)(e.target.value)} placeholder="No rush, or a date" /></label>
      </form>
      <div className="preview-msg">
        <h3>Your message to {name}</h3>
        <pre tabIndex={0}>{message}</pre>
        <div className="row">
          <button className="btn" onClick={copy}>{status === 'copied' ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />} Copy message</button>
          <a className="btn btn-ghost" href="https://x.com/lopsidedjooya" target="_blank" rel="noopener noreferrer"><FaXTwitter aria-hidden /> Open X to DM</a>
          <a className="btn btn-ghost" href="https://ig.me/m/lopsidedjooya" target="_blank" rel="noopener noreferrer"><FaInstagram aria-hidden /> Instagram DM</a>
          {site.email && <a className="btn btn-ghost" href={`mailto:${site.email}?subject=${encodeURIComponent(`Inquiry: ${kind}`)}&body=${encodeURIComponent(message)}`}><FiMail aria-hidden /> Send by email</a>}
        </div>
        <p role="status" className="status">{status === 'copied' ? 'Message copied. Paste it into a DM.' : status === 'blocked' ? 'Copying was blocked. Select the message text and copy it yourself.' : ''}</p>
        <p>{site.email ? <>Email: <a href={`mailto:${site.email}`}>{site.email}</a></> : 'A contact email is coming soon. For now, send a DM.'}</p>
      </div>
    </div>
  );
}
