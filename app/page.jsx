import Image from "next/image";
import Link from "next/link";
import { publicMetadata } from "../lib/public-pages.mjs";
import { isFeaturedPaper } from "../lib/site-content.mjs";
import Gallery from "./gallery";
import { publicSiteContent } from "../lib/site-content.server.mjs";

export const dynamic = "force-dynamic";

export const metadata = publicMetadata("/",
  "曾富 Fu Zeng | 材料科学与摄影 · Carry",
  "湖南大学材料科学与工程学院博士研究生曾富的个人网站。浏览导电聚合物研究论文、校园摄影作品和在线工具。",
);

const navItems = [
  ["关于我", "#about"],
  ["科研", "#research"],
  ["工具", "/tools"],
  ["摄影", "#photography"],
  ["联系方式", "#contact"],
  ["网站管理", "/admin/site"],
];

const aboutCards = [
  {
    title: "材料研究",
    text: "我关心电子怎样在聚合物链之间移动，以及材料的微观结构如何影响导电和热电性能。",
    meta: "Materials",
  },
  {
    title: "校园摄影",
    text: "我喜欢沿着麓山南路走进校园，拍红砖楼、书院的屋檐，也拍同一棵树在不同季节投下的影子。",
    meta: "Photography",
  },
  {
    title: "写作与报道",
    text: "作为校园学生记者，我用文字和照片记录身边的人与事，也尝试把实验室里的问题讲给更多人听。",
    meta: "Writing",
  },
];

const contacts = [
  ["小红书", "麓山南路88号", "note"],
  ["抖音", "carry", "douyin"],
  ["微博", "风云日记_", "weibo"],
  ["邮箱", "fu_zeng99@163.com", "mail"],
];

function Icon({ type }) {
  if (type === "mail") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="6" width="18" height="12" rx="2.5" />
        <path d="M5.5 8.5 12 13l6.5-4.5" />
      </svg>
    );
  }

  if (type === "douyin") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 4v9.2a3.8 3.8 0 1 1-2.8-3.66" />
        <path d="M14 6.2c.8 1.9 2.3 3.3 4.2 4" />
      </svg>
    );
  }

  if (type === "weibo") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9.1 17.5c-2.6 0-4.7-1.5-4.7-3.5 0-2.2 2.5-4.1 5.6-4.1 2.7 0 4.3 1.2 4.3 2.9 0 2.6-2.5 4.7-5.2 4.7Z" />
        <path d="M15.5 8.2c1.6.2 3 1.5 3.2 3.1" />
        <path d="M14.8 5.4c2.6.3 4.7 2.4 5 5" />
        <circle cx="9.4" cy="13.7" r="0.9" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="4" />
      <path d="M7 9.5H11" />
      <path d="M7 13H10" />
      <path d="M13.5 10L17 13.5" />
      <path d="M17 10L13.5 13.5" />
    </svg>
  );
}

export default async function Home() {
  const content = await publicSiteContent();
  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#home">
            <svg aria-hidden="true" viewBox="0 0 64 64" width="32" height="32">
              <rect width="64" height="64" rx="14" fill="#193d36" />
              <path d="M45 22a17 17 0 1 0 0 20" fill="none" stroke="#fffaf1" strokeWidth="7" />
              <circle cx="47" cy="32" r="5" fill="#edbc7b" />
            </svg>
            Carry
          </a>
          <nav aria-label="主导航">
            {navItems.map(([label, href]) => (
              href.startsWith("#") ? <a href={href} key={href}>{label}</a>
                : <Link prefetch={false} href={href} key={href}>{label}</Link>
            ))}
          </nav>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy reveal">
            <p className="eyebrow">Hunan University</p>
            <h1>曾富 <span lang="en">Fu Zeng</span></h1>
            <p className="lead">{content.intro}</p>
            <div className="hero-actions">
              <a className="primary-button" href="#research">科研成果 <span aria-hidden="true">↓</span></a>
              <a className="secondary-button" href="#photography">摄影作品 <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="hero-media reveal">
            <div className="hero-frame">
              <Image src="/images/laboratory_scene.png" alt="曾富在实验室" width={1024} height={1536}
                sizes="(max-width: 760px) 90vw, (max-width: 1100px) 40vw, 430px" fetchPriority="high" loading="eager" />
            </div>
          </div>
        </section>

        <section className="about" id="about">
          <div className="section-heading centered reveal">
            <p className="eyebrow">About Me</p>
            <h2>关于我</h2>
          </div>
          <div className="about-grid">
            {aboutCards.map((card) => (
              <article className="about-card reveal" key={card.title}>
                <p className="card-meta">{card.meta}</p>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="research" id="research">
          <div className="section-heading reveal">
            <p className="eyebrow">Research</p>
            <h2>科研成果</h2>
          </div>
          <div className="paper-list">
            {!content.papers.length && <p>暂无公开论文。</p>}
            {content.papers.map(paper => (
              <a key={paper.id} className="paper-card reveal" href={paper.link} target="_blank" rel="noreferrer">
                {isFeaturedPaper(paper) && (
                  <div className="paper-image">
                    <Image src="/images/photography/paper.PNG" width={1744} height={1156}
                      sizes="(max-width: 980px) 90vw, 540px" alt="JACS 期刊封面和论文首页" />
                  </div>
                )}
                <div>
                  <p className="eyebrow">{[paper.venue || "Paper", paper.year].filter(Boolean).join(" · ")}</p>
                  <h3>{paper.title}</h3>
                  {paper.authors && <p>{paper.authors}</p>}
                  {paper.summary && <p>{paper.summary}</p>}
                  {isFeaturedPaper(paper) && <p className="doi">DOI 10.1021/jacs.5c17758</p>}
                  <span className="text-link">查看原文 ↗</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="photography" id="photography">
          <div className="section-heading reveal">
            <p className="eyebrow">Photography</p>
            <h2>摄影作品</h2>
          </div>
          <Gallery photos={content.photos} />
        </section>

        <section className="contact" id="contact">
          <div className="contact-panel">
            <div className="section-heading reveal">
              <p className="eyebrow">Contact</p>
              <h2>联系方式</h2>
              <p>欢迎与我交流科研、摄影与写作，也欢迎分享新的想法。</p>
            </div>
            <div className="contact-grid">
              {contacts.map(([label, value, type]) => (
                <div className="contact-item reveal" key={label}>
                  <span className="contact-icon">
                    <Icon type={type} />
                  </span>
                  <div>
                    <p>{label}</p>
                    <strong>{type === "mail" ? <a href={"mailto:" + value}>{value}</a> : value}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer>© 2026 曾富 · Carry</footer>
    </div>
  );
}
