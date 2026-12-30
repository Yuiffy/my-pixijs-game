'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Image as AntImage } from 'antd';
import { DownloadOutlined, PictureOutlined } from '@ant-design/icons';
import { artworkMaterials } from '@/components/Home/SuiData';
import styles from './page.module.css';

const art = (file: string, title: string, source: string) => ({
  src: `/images/materials/miki/${file}`,
  title,
  href: `https://zh.moegirl.org.cn/File:${source}`,
});

const mask = art('mask.png', '紫色外套 · 口罩', '恶堕弥希Miki.png');
const full = [
  { src: '/images/materials/miki/hydrangea.webp', title: '白裙 · 紫阳花', href: 'https://vrp.moe/talents/miki' },
  art('uniform.png', '制服 · 红蝴蝶结', '弥希miki制服.png'),
  art('white.png', '白裙 · 闭眼', '弥希白衣女鬼.png'),
  art('school.png', '初始校服', '弥希Miki.png'),
  art('summer.jpg', '夏装 · 花海', 'Miki夏装.jpg'),
  art('bouquet.jpg', '夏装 · 捧花', 'Miki紫阳花.jpg'),
];
const portraits = [
  mask,
  art('mahjong.png', '麻将 · 旗袍', '麻将弥希Miki.png'),
  art('witch.png', '魔女', '魔女弥希miki.png'),
];
const pair = [
  mask,
  ...artworkMaterials.cat.slice(0, 2).reverse().map(item => ({
    src: item.src, title: `岁己 · ${item.title}`, href: '/?tab=gallery',
  })),
];
const groups = { 全部: [mask, ...full.slice(0, 2), ...portraits.slice(1), ...full.slice(2)], 小猫帽搭配: pair, 全身: full, 半身: portraits };

export default function Gallery() {
  const [selected, select] = useState<keyof typeof groups>('全部');
  const [preview, show] = useState<number | null>(null);
  const items = groups[selected];

  return (
    <section className="pt-8" aria-label="立绘素材库">
      <h2 className="flex items-center gap-3 text-2xl font-bold">
        <PictureOutlined className="text-purple-300" /> 立绘素材库
        <span className="text-sm font-normal text-slate-400">{items.length} 张</span>
      </h2>
      <div className={styles.tabs}>
        {(Object.keys(groups) as (keyof typeof groups)[]).map(key => (
          <button key={key} type="button" aria-pressed={selected === key} onClick={() => select(key)}>{key}</button>
        ))}
      </div>
      {selected === '小猫帽搭配' && (
        <p className="mb-5 text-sm text-slate-300">按紫色外套和口罩搭配展示。弥希这张是半身图，暂未确认官方有“情侣装”的说法。</p>
      )}
      <AntImage.PreviewGroup
        items={items.map(item => item.src)}
        preview={{
          visible: preview !== null,
          current: preview ?? 0,
          onChange: current => show(current),
          onVisibleChange: visible => { if (!visible) show(null); },
        }}
      >
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-7">
          {items.map((item, i) => (
            <article key={item.src}>
              <button className={styles.art} type="button" onClick={() => show(i)} aria-label={`放大查看${item.title}`}>
                <Image unoptimized fill src={item.src} alt={item.title} />
              </button>
              <div className="flex items-center justify-between gap-1 mt-2 text-sm">
                <h3>{item.title}</h3>
                <a className="text-purple-300 text-lg p-2" href={item.src} download aria-label={`下载${item.title}`} title="下载原图"><DownloadOutlined /></a>
              </div>
              <a className="text-xs text-slate-400" href={item.href}>图片出处 ↗</a>
            </article>
          ))}
        </div>
      </AntImage.PreviewGroup>
    </section>
  );
}
