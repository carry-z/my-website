"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { photoUrl } from "../lib/site-content.mjs";
import styles from "./gallery.module.css";

const icons = {
  previous: "M20 12H4m7-7-7 7 7 7",
  next: "M4 12h16m-7-7 7 7-7 7",
  pause: "M8 5v14m8-14v14",
  play: "M7 4v16l12-8Z",
  expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
  close: "M5 5l14 14M5 19 19 5",
};

function Control({ icon, label, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label}>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={icons[icon]} />
      </svg>
    </button>
  );
}

function Slide({ photo, expanded }) {
  const [failed, setFailed] = useState(false);
  if (failed) return (
    <div className={styles.error} role="status">
      图片加载失败
      <button type="button" onClick={() => setFailed(false)}>重试</button>
    </div>
  );
  return (
    <Image fill src={photoUrl(photo)} alt={photo.caption} draggable={false}
      sizes={expanded ? "100vw" : "(max-width: 1240px) 100vw, 1192px"}
      unoptimized={Boolean(photo.asset)} onError={() => setFailed(true)} />
  );
}

export default function Gallery({ photos }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const container = useRef(null);
  const dialog = useRef(null);
  const touch = useRef(null);
  const count = photos.length;
  const current = index < count ? index : 0;
  const photo = photos[current];

  useEffect(() => {
    if (count < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const respectMotion = () => { if (reduced.matches) setPlaying(false); };
    respectMotion();
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.25;
      update();
    }, { threshold: 0.25 });
    observer.observe(container.current);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", respectMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", respectMotion);
    };
  }, [count]);

  useEffect(() => {
    if (!playing || !visible || expanded || hovered || count < 2) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % count), 6500);
    return () => clearInterval(timer);
  }, [playing, visible, expanded, hovered, count]);

  if (!photo) return <p>暂无公开摄影作品。</p>;

  function select(next) {
    setPlaying(false);
    setIndex((next + count) % count);
  }

  function onKeyDown(event) {
    if (event.target.tagName === "SELECT" || count === 1) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      select(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  }

  function onTouchEnd(event) {
    if (!touch.current || count === 1) return;
    const dx = event.changedTouches[0].clientX - touch.current.clientX;
    const dy = event.changedTouches[0].clientY - touch.current.clientY;
    touch.current = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) select(current + (dx < 0 ? 1 : -1));
  }

  const viewer = full => (
    <>
      <div className={styles.frame}
        onPointerEnter={event => { if (event.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches) setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={onTouchEnd}>
        {(!expanded || full) && <Slide key={photo.id} photo={photo} expanded={full} />}
      </div>
      <div className={styles.toolbar}>
        <div className={styles.caption} aria-live={playing ? "off" : "polite"} aria-atomic="true">
          <span>{String(current + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
          {photo.caption}
        </div>
        <div className={styles.controls}>
          {count > 1 && <>
            <label className={styles.picker}>
              <span aria-hidden="true">选图 ▾</span>
              <select aria-label="选择作品" value={current} onChange={event => select(Number(event.target.value))}
                onFocus={() => setPlaying(false)}>
                {photos.map((item, i) => <option key={item.id} value={i}>{i + 1} · {item.caption}</option>)}
              </select>
            </label>
            <Control icon="previous" label="上一张" onClick={() => select(current - 1)} />
            {!full && <Control icon={playing ? "pause" : "play"} label={playing ? "暂停展播" : "自动展播"}
              onClick={() => setPlaying(!playing)} />}
            <Control icon="next" label="下一张" onClick={() => select(current + 1)} />
          </>}
          {full
            ? <Control icon="close" label="关闭大图" onClick={() => dialog.current.close()} />
            : <Control icon="expand" label="全屏查看" onClick={() => {
              setPlaying(false);
              setExpanded(true);
              dialog.current.showModal();
            }} />}
        </div>
      </div>
    </>
  );

  return (
    <div ref={container} className={styles.gallery} role="region" aria-label="摄影展播"
      aria-roledescription="轮播" onKeyDown={onKeyDown}>
      {viewer(false)}
      <dialog className={styles.dialog} ref={dialog} aria-label="摄影大图" onClose={() => setExpanded(false)}>
        {expanded && viewer(true)}
      </dialog>
    </div>
  );
}
