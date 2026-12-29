// Embedded as well as distributed in the ZIP. A copied offline HTML keeps
// its photo credits, licence and sources without making network requests.
const link = (href: string, label: string) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const photos = ['柳州美景-3', '蟠龙山风光', '驾鹤山风光']
  .map((name) => link(`https://commons.wikimedia.org/wiki/File:${name}_-_panoramio.jpg`, name))
  .join('\u3000');

export const cityCredits = `<footer class="cityPrint">抢先试玩\u3000/\u300058 Preview\u3000\u3000© OpenStreetMap contributors · ODbL\u3000<button id="sourceInfo" type="button" aria-haspopup="dialog">地图与摄影</button></footer>
<dialog id="citySources" aria-labelledby="sourceHeading">
  <small>柳州\u3000/\u3000文惠桥</small>
  <h3 id="sourceHeading">柳江南岸的实景</h3>
  <p>站在滨江东路的亲水步道，透过桥拱看文庙，沿岸的低楼后面是山。</p>
  <p>摄影\u3000涔水影人\u3000·\u30002010—2011<br>${photos}</p>
  <p>照片由 Wikimedia Commons 提供，按 ${link('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0')} 使用。游戏对照片取景、分层投影和调色，并绘制水面倒影。</p>
  <p>路网和岸线 © ${link('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors')} · ODbL。街区经过压缩，店面、支线和撤离点按玩法设计。</p>
  <form method="dialog"><button autofocus>返回</button></form>
</dialog>`;
