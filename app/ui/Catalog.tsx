"use client";
import Link from "next/link";
import type { MediaItem } from "@/lib/types";

const icons = ["🎂","💍","💐","🥂","🎉","✨","🎊","🌸"];

function WhatsAppIcon({href}:{href:string}) {
  return <a className="wa-float" href={href} target="_blank" rel="noreferrer" aria-label="Enquire on WhatsApp" onClick={e=>e.stopPropagation()}>
    <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3.2A12.7 12.7 0 0 0 5.1 22.4L3.2 28.8l6.6-1.9A12.8 12.8 0 1 0 16 3.2Zm0 23.1c-2 0-3.9-.5-5.6-1.6l-.4-.2-3.9 1.1 1.1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.3Zm5.8-7.9c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2c-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-2.1-1-3.5-2.8-3.9-3.3-.3-.5-.7-.5-.9-.1-.2.2-.5.7-.7 1-.2.3-.1.6 0 .8.1.2.9 1.5 2.1 2.5 1.2 1.1 2.3 1.5 2.7 1.7.4.2.7.2 1 .1.3-.1 1.1-.5 1.3-1 .2-.5.2-.9.1-1.1-.1-.2-.3-.3-.6-.4Z"/></svg>
  </a>
}

export default function Catalog({items,categories}:{items:MediaItem[],categories:string[]}) {
  const categoryItems = categories.map((name,i) => {
    const media = items.filter(x=>x.category===name);
    const hero = media[0];
    return {name, media, hero, icon:icons[i%icons.length]};
  });

  return <section>
    <div className="catalog-heading">
      <div>
        <div className="eyebrow">CHOOSE YOUR CELEBRATION</div>
        <h2 className="section-title big">Open a memory album</h2>
        <p className="muted">Beautiful event covers first. Click a cover to enter its full photo & video collection.</p>
      </div>
      <div className="memory-count">{items.length}<span> memories</span></div>
    </div>

    {categoryItems.length===0 ? <div className="empty-state card"><div className="empty-flower">✿</div><h3>Your celebration gallery is waiting</h3><p className="muted">Create a category such as Birthday or Wedding from the Admin panel, then upload its memories.</p></div> :
    <div className="category-cover-grid">
      {categoryItems.map(({name,media,hero,icon}) => <Link href={`/category/${encodeURIComponent(name)}`} className="category-cover" key={name}>
        <div className="cover-image">
          {hero ? <img src={hero.thumbnail||hero.url} alt={name} loading="lazy"/> : <div className="cover-placeholder"><span>{icon}</span></div>}
          <div className="cover-shade"/>
          <div className="cover-sparkles">✦　·　✧　·　✦</div>
          <div className="cover-icon">{icon}</div>
          <div className="cover-bottom">
            <div className="cover-name">{name}</div>
            <div className="cover-meta">{media.length} {media.length===1?"memory":"memories"} <span>·</span> View album →</div>
          </div>
        </div>
      </Link>)}
    </div>}
  </section>;
}
