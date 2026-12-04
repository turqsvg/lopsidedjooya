import Link from 'next/link';
import { Sticker } from '@/components/Sticker';
export default function NotFound() {
  return (
    <section className="section lost">
      <div className="lost-sticker"><Sticker n={5} float d={{ x: '0%', y: '0%', w: '100%', r: '5deg' }} /></div>
      <h1 className="title">Page not found</h1>
      <p>This page does not exist or has been removed.</p>
      <p><Link className="btn" href="/">Back to the home page</Link></p>
    </section>
  );
}
