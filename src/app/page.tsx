import { site, shop } from '@content/site';
import { about, skills } from '@content/about';
import { FiArrowUpRight } from 'react-icons/fi';
import { ArtGallery } from '@/components/ArtGallery';
import { FanCorner } from '@/components/FanCorner';
import { Avatar } from '@/components/Avatar';
import { Banner } from '@/components/Banner';
import { Greeting } from '@/components/Greeting';
import { Commission } from '@/components/Commission';
import { Name, Tpl, PinkifyButton } from '@/components/Personalize';
import { Socials } from '@/components/Socials';
import { Sticker } from '@/components/Sticker';
import { Strip } from '@/components/Strip';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><i aria-hidden />console.log(&quot;hi, I&rsquo;m <Name />&quot;)</p>
            <h1>
              <span className="sr-only">{site.alias} (<Name />), full-stack developer</span>
              {site.titleLines.map((line, n) => (
                <span key={line} className={`line line-${n}`} aria-hidden>
                  {[...line].map((c, i) => <span key={i} style={{ ['--i' as string]: i, ['--r' as string]: `${[-5, 3, -2, 6, -4, 2, -3, 5][(i + n * 3) % 8]}deg` }}>{c}</span>)}
                </span>
              ))}
            </h1>
            <Greeting />
            <Socials />
          </div>

          <div className="collage" aria-hidden>
            <span className="blob" />
            <span className="burst" />
            <Sticker n={9} eager live d={{ x: '23%', y: '13%', w: '56%', r: '-4deg', z: 3 }} m={{ x: '24%', y: '10%', w: '54%', r: '-4deg', z: 3 }} />
            <Sticker n={6} eager live float delay={0} d={{ x: '-3%', y: '2%', w: '34%', r: '-9deg', z: 4 }} m={{ x: '-1%', y: '0%', w: '32%', r: '-9deg', z: 4 }} />
            <Sticker n={8} eager live float delay={1.4} d={{ x: '66%', y: '-1%', w: '36%', r: '8deg', z: 2 }} m={{ x: '68%', y: '1%', w: '32%', r: '8deg', z: 2 }} />
            <Sticker n={14} live float delay={0.7} d={{ x: '54%', y: '57%', w: '46%', r: '5deg', z: 5 }} m={{ x: '58%', y: '55%', w: '42%', r: '5deg', z: 5 }} />
            <Sticker n={10} live d={{ x: '-2%', y: '57%', w: '40%', r: '-6deg', z: 4 }} m={{ x: '0%', y: '55%', w: '38%', r: '-6deg', z: 4 }} />
          </div>
        </div>

        <div className="hero-lower">
          <div className="frame">
            <i className="tape" aria-hidden />
            <Banner />
            <div className="badge"><Avatar /></div>
            <Sticker n={12} d={{ x: '78%', y: '-26%', w: '27%', r: '7deg', z: 4 }} m={{ x: '72%', y: '-24%', w: '30%', r: '7deg', z: 4 }} float delay={0.4} />
          </div>
          <div className="hero-right">
            <p className="role">{site.role}</p>
            <p className="dots">{site.stack.join(' • ')}</p>
            <p className="dots">{site.focus.join(' • ')}</p>
            {site.isOpen && <p className="open"><i aria-hidden />{site.availability}</p>}
            <div className="row">
              <a className="btn" href="#contact">Get in touch</a>
              <a className="btn btn-ghost" href="#about">About me</a>
            </div>
          </div>
        </div>
        <PinkifyButton className="hero-pinkify" />
      </section>

      <Strip />

      <section id="about" className="section band">
        <div className="about">
          <header className="about-head">
            <h2 className="title">About me</h2>
            <div className="pile" aria-hidden>
              <Sticker n={7} d={{ x: '55%', y: '-2%', w: '40%', r: '7deg', z: 2 }} />
              <figure className="polaroid"><Avatar decorative /><figcaption>still learning, still building</figcaption></figure>
              <Sticker n={13} live d={{ x: '44%', y: '63%', w: '46%', r: '-5deg', z: 4 }} />
              <Sticker n={1} live float d={{ x: '-6%', y: '68%', w: '38%', r: '6deg', z: 4 }} />
            </div>
          </header>
          <div className="story">{about.map((p) => <p key={p}><Tpl text={p} /></p>)}</div>
        </div>
      </section>

      <section id="gehlee" className="fc" aria-labelledby="fc-title">
        <div className="fc-inner">
          <header className="fc-head">
            <p className="eyebrow"><i aria-hidden />fan.corner(&quot;UNIS&quot;)</p>
            <h2 id="fc-title"><span>Gehlee</span><em>my bias</em></h2>
          </header>
          <FanCorner />
        </div>
      </section>

      <section id="art" className="section art">
        <div className="head-deco">
          <h2 className="title">Artwork</h2>
          <Sticker n={5} float d={{ x: '62%', y: '-40%', w: '18%', r: '6deg', z: 2 }} m={{ x: '64%', y: '-48%', w: '32%', r: '6deg', z: 2 }} />
        </div>
        <ArtGallery />
        <div className="shop">
          <p><b>Stickers</b> are available on my Ko-fi shop.</p>
          <a className="btn" href={shop.url} target="_blank" rel="noopener noreferrer">Visit the shop <FiArrowUpRight aria-hidden /></a>
        </div>
      </section>

      <section id="skills" className="section skills">
        <div className="head-deco">
          <h2 className="title">Skills</h2>
          <Sticker n={5} float d={{ x: '66%', y: '-52%', w: '19%', r: '6deg', z: 2 }} m={{ x: '60%', y: '-60%', w: '38%', r: '6deg', z: 2 }} />
          <Sticker n={2} d={{ x: '83%', y: '-26%', w: '15%', r: '-8deg', z: 3 }} m={null} />
        </div>
        <ul className="stack" aria-label="Core tools">{site.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="skill-rows">
          {skills.map((s) => (
            <div className="skill-row" key={s.area}>
              <div><h3>{s.area}</h3><p>{s.note}</p></div>
              <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section id="social" className="section social-section">
        <Sticker n={11} float d={{ x: '71%', y: '-13%', w: '18%', r: '6deg', z: 3 }} m={{ x: '63%', y: '-9%', w: '33%', r: '6deg', z: 3 }} />
        <Sticker n={3} d={{ x: '86%', y: '-6%', w: '13%', r: '-8deg', z: 2 }} m={null} />
        <h2 className="title">Find me online</h2>
        <Socials big />
      </section>

      <section id="contact" className="section contact">
        <div className="contact-top">
          <header className="contact-head">
            <h2 className="title">Let’s build something</h2>
            <p className="open-line">{site.availability}</p>
            <p>Discord bots, MediaWiki development and customization, websites, frontend and UI work, automation and integrations.</p>
          </header>
          <div className="cluster" aria-hidden>
            <span className="blob" />
            <Sticker n={4} live d={{ x: '28%', y: '0%', w: '60%', r: '5deg', z: 2 }} />
            <Sticker n={14} live float d={{ x: '-4%', y: '46%', w: '54%', r: '-6deg', z: 3 }} />
            <Sticker n={16} live d={{ x: '60%', y: '55%', w: '40%', r: '8deg', z: 3 }} />
          </div>
        </div>
        <Commission />
      </section>
    </>
  );
}
