export const titles = [
  "初一回家",
  "家长专场",
  "主动一点",
  "给我个玩具",
  "够吃了",
];
export const indexOfChapter = (s: number) => (s < 6 ? 1 : 2 + Math.floor((s - 6) / 4));
export const stops = [
  ["桶装水的押金条粘在伞下", "一号伞", -1.75, 1.3, 1.6],
  ["右边传来呼吸声", "二号伞", 1.75, 1.3, 0],
  ["第三把伞上有我家的钥匙", "三号伞", -1.75, 1.3, -1.6],
  ["把门禁记录还原", "走廊尽头", 0, 1.4, -3.8],
  ["打印发薪日的流水", "收银台", -1.4, 1.2, 1.6],
  ["找齐两个人留下的小票", "咖啡桌", 1.35, 1, 0],
  ["是谁还在替我们回话？", "第三部手机", -1.35, 1, -1.6],
  ["跟着地上的水印出去", "员工通道", 0, 1.4, -3.8],
  ["找一九九五年的夜班工人", "值班表", -1.4, 1.2, 1.6],
  ["哪张床上写着周宁？", "出生证", 1.35, 1, 0],
  ["复原被洗掉的留言", "录音机", -1.35, 1, -1.6],
  ["有人在水池里洗碗", "厨房门", 0, 1.4, -3.8],
  ["看看还剩多少时间", "手机", 0.36, 0.9, 0.51],
  ["听听我小时候说过什么", "水獭", -2.41, 1.13, -2.66],
  ["窗边多了一扇门", "厨房门", -1.8, 1.42, 3.24],
  ["决定最后一双筷子放哪儿", "第四只碗", 0.71, 1.06, 0],
] as const;
export function newMemory() {
  return {
    sightings: 0,
    late: false,
    exposed: false,
    checked: false,
    honest: false,
    shortLease: false,
    parentsFund: false,
    detour: 0,
    faults: 0,
    plan: 0,
    overtime: false,
    errors: 0,
    waiver: false,
    original: false,
    listened: false,
    renew: false,
    wrongs: 0,
  };
}
export type Memory = ReturnType<typeof newMemory>;
type Lines = (script: string[], then: () => void) => void;
type Menu = (
  head: string,
  text: string[],
  choices: string[],
  pick: (i: number) => void,
) => void;
type Actions = {
  stage: number;
  answer: string;
  m: Memory;
  lines: Lines;
  menu: Menu;
  advance: () => void;
  finish: (ending: number) => void;
  shock: () => void;
  tape: (done: (heard: boolean) => void) => void;
};
export const endings = [
  [
    "自动续费",
    "我把筷子塞进孩子手里。\n电视里，代言人一栏换成了周宁。\n孩子说不。我听见自己说，努力一下。",
  ],
  [
    "留一双",
    "我下了四层楼，一次也没回头。\n整栋楼只剩四〇二亮着。\n天快亮时，妈把那双筷子又洗了一遍。",
  ],
  [
    "够吃了",
    "我把筷子收进抽屉。时钟又走了。\n妈问，你明天想吃什么？\n我说，明天睡醒再想吧。\n\n十九点十三分。",
  ],
];
export function play({
  stage,
  answer,
  m,
  lines,
  menu,
  advance,
  finish,
  shock,
  tape,
}: Actions) {
  const say = (...s: string[]) => lines(s, advance);
  function retry(hint: string, again: () => void) {
    m.wrongs++;
    shock();
    lines([hint], again);
  }
  function tag(title: string, body: string, correct: number, response: string) {
    const ask = () => menu(
        "征婚登记表 · 把姓名贴回去",
        [title, body, "徐青送水，罗梅巡诊，何雨住楼上。"],
        ["何雨", "徐青", "罗梅"],
        (i) => {
          if (i !== correct) retry("门卫|写错了。又一个人叫儿媳妇。", ask);
          else say(response);
        },
      );
    ask();
  }
  function order(
    title: string,
    clue: string,
    labels: string[],
    code: string,
    done: () => void,
  ) {
    let path = "";
    function select() {
      const options = labels
        .map((label, i) => ({ label, i }))
        .filter(({ i }) => !path.includes(String(i)));
      menu(
        title,
        [
          clue,
          path
            ? path
                .split("")
                .map((n) => labels[Number(n)])
                .join(" → ")
            : "依次选择，按原来的顺序排好。",
        ],
        options.map((o) => o.label),
        (i) => {
          path += options[i].i;
          if (path.length < labels.length) select();
          else if (path !== code) {
            path = "";
            retry("广播|顺序错误。所有记录已并入户主名下。", select);
          } else done();
        },
      );
    }
    select();
  }
  function budget() {
    let cash = 7600;
    const bills = [
      [m.shortLease ? "月租 2400 + 存款 2950" : "长租 2200 + 存款 3150", 5350],
      ["吃饭通勤", 1600],
      ["爸的药", 650],
      ["相亲年费", 998],
    ] as const;
    const paid = new Set<number>();
    function bill() {
      menu(
        "工资条背面 · 爸爸替我分好了",
        [
          `到账 7,600 元\u3000／\u3000余 ${cash} 元`,
          "勾完四项。房子没买，首付得先攒。",
        ],
        bills.map(([n, v], i) => `${(paid.has(i) ? "✓ " : "") + n} ${v}`),
        (i) => {
          if (paid.has(i)) {
            cash += bills[i][1];
            paid.delete(i);
          } else {
            cash -= bills[i][1];
            paid.add(i);
          }
          if (paid.size < 4) {
            bill();
            return;
          }
          shock();
          menu(
            "余额 −998 元",
            [
              "主管\u3000今晚值到早八，补贴一千。",
              "妈\u3000会员费我垫了。你爸那盒药还能掰着吃。",
            ],
            ["接下通宵班", "退掉会员，先买药"],
            (j) => {
              m.overtime = j === 0;
              m.renew = m.overtime;
              say(
                m.overtime
                  ? "考勤机|本月第九次通宵。可支配余额，两元。"
                  : "退款凭条|原路退回 998 元。母亲仍保留代言权。",
                m.overtime
                  ? "我|我把两块钱投进咖啡机。它说，还差三十。"
                  : "主管|今晚不来？年后你先别回来，等通知。",
              );
            },
          );
        },
      );
    }
    bill();
  }
  function restore() {
    menu(
      "家长版 · 合并聊天记录",
      [
        "小林\u3000请不要再联系。",
        "周宁\u3000好的。祝顺利。",
        "母亲\u3000那就周六老地方。",
      ],
      ["保留前两条原话", "只留母亲的安排"],
      (i) => {
        m.original = i === 0;
        say(
          m.original
            ? "录音|先是一双鞋走出店门。隔了半分钟，另一双往反方向走了。"
            : "桌下|两把椅子磕在一起。桌子底下，四只鞋尖都在朝外。",
          "我|第三部手机背面，压着一枚旧铁牌。红星纺织厂，托儿所夜班。",
        );
      },
    );
  }
  function last() {
    const open = m.original && m.listened && !m.renew;
    const choices = ["摆给孩子", "留在桌上，自己走"];
    if (open) choices.push("收进抽屉");
    else choices.push("再听一遍，撤回代答");
    menu(
      "最后一双筷子",
      [
        m.original ? "两个人都说了不。" : "小林的原话还压在第三部手机里。",
        m.listened ? "妈说，她想去上夜校。" : "录音里还有一段空白。",
        m.renew ? "代言权明天自动续费。" : "续费已取消。",
      ],
      choices,
      (i) => {
        if (i < 2 || open) {
          finish(i);
          return;
        }
        function review() {
          if (!m.original) {
            restoreReview();
            return;
          }
          if (!m.listened) {
            tape((heard) => {
              m.listened = heard;
              if (heard) lines(
                  [
                    "妈|我要去学电工。厂里招维修工，一个月能多拿四十块。",
                    "妈|那时候我想，有了钱，就能在厂门口租一间带窗户的房。",
                  ],
                  last,
                );
              else last();
            });
            return;
          }
          menu(
            "代扣授权",
            ["不续费，代言到今晚为止。"],
            ["解除授权", "算了"],
            (j) => {
              m.renew = j !== 0;
              last();
            },
          );
        }
        function restoreReview() {
          menu(
            "手机 · 回收站",
            ["小林和周宁都已道别。"],
            ["恢复两人的记录", "算了"],
            (j) => {
              m.original = j === 0;
              last();
            },
          );
        }
        review();
      },
    );
  }
  switch (stage) {
    case 6:
      lines(
        [
          answer === "代答"
            ? "门卫|家长通道。把你儿子的资料填一下。"
            : "门外的我|给她们叫对名字。别像我，三十一年只叫儿子。",
          "我|雨伞都在滴水。每张简历上，名字都被同一支红笔划掉了。",
          "妈|你看那个姑娘，扛那么大一桶水，腰好，往后抱孩子不费劲。",
        ],
        () => tag(
            "一号伞\u300018:40",
            "押金二十，空桶回收。",
            1,
            "徐青|师傅，桶放门口就行。我还得跑十一家。",
          ),
      );
      break;
    case 7:
      tag(
        "二号伞\u300018:05",
        "四〇二，降压药不可自行减量。",
        2,
        "罗梅|叔，药按时吃。相亲的事别再往诊室打电话了。",
      );
      break;
    case 8:
      tag(
        "三号伞\u300018:22",
        "五〇二，楼板渗水，借钥匙查水管。",
        0,
        "何雨|你们厨房的水开了多久了？楼下说，水里全是乳牙。",
      );
      break;
    case 9:
      order(
        "门禁 · 按进楼时间复核",
        "罗梅 18:05\u3000何雨 18:22\u3000徐青 18:40",
        ["送水", "巡诊", "楼上邻居"],
        "120",
        () => say(
            "最后一张简历|周桂兰。纺织女工，有夜校名额。婚后由男方决定去留。",
            "我|是妈。纸的背面，是昨天咖啡店的取餐号。推开防火门，咖啡还冒着气。",
          ),
      );
      break;
    case 10:
      lines(
        [
          "收银机|欢迎光临。您的下班申请正在审核。",
          m.late
            ? "主管 · 语音转文字|小周，上次三点都能回消息，今天怎么不行？"
            : "主管 · 语音转文字|小周，没成家就别跟有孩子的抢假了。转正答辩快到了吧？",
          "我|小票一直往外吐。第一行写着我的税后工资。",
        ],
        budget,
      );
      break;
    case 11:
      order(
        "把两份小票拼回昨晚",
        "18:02 下单\u300018:46 收款\u300018:47 告别",
        ["还款 32", "祝顺利", "两杯 64"],
        "201",
        () => say(
            "小林 · 小票背面|家里催我买学区房。房子都没见着，孩子上的学校倒选好了。",
            "我|我说，我家也一样。那是我们唯一一次一起笑。",
            "妈|她都笑了。你主动一点嘛，别跟块木头似的。",
          ),
      );
      break;
    case 12:
      restore();
      break;
    case 13:
      say(
        m.overtime
          ? "主管|打卡机显示你一直在岗。小周，你有多久没回家了？"
          : "人事|退出项目群之前，记得把新人带会。",
        "收银机|打印完成。购房意向书三百六十页。签字人，周宁的父亲。",
        "我|这张纸长得一直拖进门缝。另一头印着公司的考勤章。",
      );
      break;
    case 14:
      say(
        "值班表 · 一九九五年|周桂兰，连值七晚。白班替班人一栏，签的还是周桂兰。",
        "我|她在工厂托儿所照顾了二十几个孩子。我的名字旁边有一行字。",
        "红笔|家属自带，不占床位。",
      );
      break;
    case 15:
      order(
        "录音盒 · 从旧到新",
        "出生证 1995\u3000夜校准考证 1994\u3000入托证 1997",
        ["出生", "入托", "夜校"],
        "201",
        () => say(
            "外婆 · 磁带 A 面|上什么夜校，嫁过去就好了。他家有房，你少熬多少年。",
            "我|磁带里有人在洗碗。每当妈要开口，水龙头就拧大一点。",
          ),
      );
      break;
    case 16:
      tape((heard) => {
        m.listened = heard;
        if (heard) say(
            "妈|我要去学电工。厂里招维修工，一个月能多拿四十块。",
            "妈|那时候我想，有了钱，就能在厂门口租一间带窗户的房。",
            "我|她停了一会儿。这次没人替她把话接过去。",
          );
        else say(
            "磁带 B 面|啪。空白处被录进了我的声音。",
            "我 · 录音|她说她愿意。",
          );
      });
      break;
    case 17:
      say(
        "我|厨房那扇门的背面，满是我的身高刻痕。最后一道，刻在今天。",
        "铅笔字|周宁，三十一岁。离开家以后，长高了两厘米。",
        "妈|洗完这个碗我就歇了。你帮我把火关一下。",
      );
      break;
    case 18:
      menu(
        "19:12 · 仅剩一分钟",
        [
          m.overtime
            ? "主管\u3000你怎么还没到？全组都在等你。"
            : "人事\u3000岗位已撤销，补偿另行通知。",
          m.plan === 2
            ? "舅舅\u3000你爸说你年后回来入职。"
            : m.plan === 1
              ? "中介\u3000您爸在问 1804 降了多少。"
              : "房东\u3000年后回来记得拍水表。",
          m.renew
            ? "家长帮\u3000代言服务将续费。"
            : "家长帮\u3000是否恢复年度会员？",
        ],
        ["取消代言并关机", "替全家续费"],
        (i) => {
          m.renew = i === 1;
          say(
            i === 1
              ? "家长帮|谢谢。现在您也可以为您的子女代言了。"
              : "我|第一次，手机黑下去以后，屏幕上只剩我自己。",
          );
        },
      );
      break;
    case 19:
      say(
        "水獭 · 按一下|妈，等我长大了，给你买大房子。",
        "水獭 · 再按一下|妈，等我长大了，给你买大房子。",
        "我|背后的线拆开了。里头是那张夜校准考证。照片上，妈比我现在还小。",
      );
      break;
    case 20:
      lines(
        [
          m.sightings
            ? "爸|你一个人对着电脑吃盒饭的照片，我跟你妈看了一宿。"
            : m.plan === 2
              ? "爸|厂里都说好了。你还要面什么试？"
              : m.checked
                ? "爸|低两层都能卖一百四十一万，咱这层能差到哪儿去？"
                : "爸|三张截图我都看了。再跌，跌得过你一年房租吗？",
          "妈|首付是我跟你爸一分一分攒的。你要是过不好，叫我们这辈子怎么算？",
          "我|我上个月在公司厕所里睡着了。醒的时候，保洁阿姨以为我死了。",
          "妈|那你怎么不早说。饭还热着呢。",
        ],
        () => menu(
            "水声小了",
            ["隔着门，妈把碗递给我。"],
            ["妈，我真的撑不住了", "没事，我会努力"],
            (i) => say(
                i === 0
                  ? "妈|碗放下。别割着手。"
                  : "我|手里一轻。碗底裂出一条细缝。",
                "我|她把水龙头关了。我们隔着门站了好久。",
              ),
          ),
      );
      break;
    case 21:
      last();
      break;
    default:
      throw new Error("无效章节");
  }
}
