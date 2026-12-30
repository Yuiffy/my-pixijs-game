import Image from 'next/image';
import Link from 'next/link';
import Gallery from './Gallery';
import styles from './page.module.css';

export const metadata = {
  title: '弥希 Miki 应援站｜立绘素材库',
  description: '收录弥希 Miki 的制服、白裙、紫色外套等立绘，支持放大预览、保存原图和岁己小猫帽搭配对照。',
};

export default function MikiPage() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.inner}>
          <Image priority unoptimized src="/images/materials/miki/mahjong.png" alt="弥希 Miki" width={828} height={1792} className={styles.portrait} />
          <nav className="flex justify-between items-center relative text-sm text-purple-100">
            <Link href="/?tab=gallery">← 岁己素材库</Link>
            <a href="https://space.bilibili.com/477317922/">B站个人空间 ↗</a>
          </nav>
          <div className={styles.bio}>
            <p className="tracking-widest text-purple-300 text-xs sm:text-sm">VirtuaReal 第五期生</p>
            <h1 className="font-black my-4">弥希 <span>Miki</span><small>非官方应援站</small></h1>
            <p>清光高校学生会副会长</p>
            <p className="text-sm mt-2 text-slate-300">生日 4 月 11 日 · 应援色 #BF90F0</p>
          </div>
        </div>
      </header>
      <div className={styles.inner}>
        <Gallery />
        <footer className="border-t border-white/10 py-8 mt-10 text-sm text-slate-400 leading-7">
          <p>图片归原作者及相关权利人所有，使用前请确认原作者的授权范围。</p>
          <div className="flex gap-x-6 flex-wrap text-purple-300">
            <a href="https://zh.moegirl.org.cn/弥希">萌娘百科图集 ↗</a>
            <a href="https://vrp.moe/talents/miki">紫阳花立绘出处 ↗</a>
            <a href="https://www.bilibili.com/opus/703565091176448001">弥希的素材包动态 ↗</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
