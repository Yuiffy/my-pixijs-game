# 《山顶见！》美术与参考

## 文件

| 用途 | 交付文件 | 母版或源码 |
| --- | --- | --- |
| 16∶9 横幅 | `output/summit/cover.png` | `toy/summit/assets/cover.png`，1672 × 941 |
| 4∶3 卡片 | `output/summit/poster.png` | `toy/summit/assets/poster.png`，1448 × 1086 |
| 方形图标 | `output/summit/icon.png`，512 × 512 | `toy/summit/assets/icon.png`，1254 × 1254 |
| 游戏里的小鸟 | 实时 3D 模型 | `bird.ts`、`hikers.ts`、`meadow.ts` |
| 空中的弥鲸 | 实时 3D 模型 | `whale.ts`、`whale-face.ts`、`saddle.ts` |

封面、卡片和图标都采用 Codex 内置 ImageGen。512 像素图标与 64 像素页签图是同一母版的等比缩小版本。卡片图针对横向 4∶3 重新构图。游戏用 Three.js 实时绘制，模型和场景由代码生成，三张宣传图均不参与运行时渲染。开发者可从 `toy/summit` 目录查看文中源码和素材。

## 角色依据

- 岁己小鸟的造型来自项目里的 `public/images/materials/bird/岁己_小鸟跳静态图.png` 与 `public/images/materials/bird/指人笑.png`。保留浑圆的身形、墨色锯齿翼尖、上翘的尾巴、细脚、橙色菱形嘴和两种眉眼。
- 独角鲸使用资料库 `弥鲸设计图.png` 三视图与 `鲸鱼偷看弥.png` 表情参考。保留蓝色圆润身体、竖条浅色腹部、螺旋独角、深紫刘海和鱼形发夹。模型在 `whale.ts`，面部绘制与眨眼图集在 `whale-face.ts`，眼睛、睫毛及表情随脸部曲面弯曲。
- 翼尖和尾尖共用一个深色组，浅羽有雪白、银白、珠灰、烟灰、奶油、樱粉、冰蓝和薄荷。嘴、眉眼及脚保留固定颜色，以便远看和迎光时仍能辨认。
- 岛上的音乐、风声、潮汐、树林和猪鼻哨录音由 Sound 生成。短促的交互提示音在浏览器本地合成。

## 三张成图的实际提示词

### 横幅

横幅在上一轮构图上替换独角鲸和小鸟细节。卡片是独立的 4∶3 版本。以下文字供开发留档，玩家界面只使用通用名称。

```text
Precise art correction of IMAGE 1. Return just the original polished, finished game key art, original landscape aspect 16:9 (width 1672 and height 941). Preserve everything in image 1 except the flying character in the upper-right blue sky. Keep EXACT Chinese lettering 山顶见！ with its flag and star, the three round white birds with two-tone black wings, scarves, faces, bird feet, pink pig nose squeaker with 2 holes, orange fruit tea and red megaphone, hillside, wildflowers, sunlight, lake, lighthouse, bridge, balloon, petals and mountain scenery, ALL exactly where they are, crisp, vibrant, faceted 3D. Do not move or repaint the rest.

Remove the entire old purple horizontal flying whale and red bow in the sky. REPLACE it with the SINGLE tiny, adorable 3D flying NARWHAL MASCOT 弥鲸 from the supplied character turnaround in IMAGE 2 and the peek emote IMAGE 3. Model the character faithfully to these references. It is a chubby upright egg-shaped little sky-blue narwhal kigurumi mascot, like a 3D vinyl figure. Floating in a playful, almost upright slight forward lean, flying down-left, in three-quarter FRONT view, head up facing us with both EYES visible. Exactly ONE big warm butter-gold spiral unicorn horn grows from the forehead of the blue hood and points up and slightly forward. Its whole little peach anime face peeks through the ROUND opening in front of the blue suit, large and VERY legible, with a short dark navy blunt bob, bangs, one tiny lavender diamond fish hairclip on viewer's right, two half-lidded amethyst eyes with sparkles and lashes, a tiny happy smile and rosy cheeks. A single little white dot on the outer blue side of the suit. White rounded tummy with fine vertical pale blue ribbing, two outstretched stubby peach mitten arms and two tiny peach feet, and a single small curved light blue fluked tail floating back to the right. Body is a continuous bean from head to feet with no neck. Absolutely no bow, no ribbon and no other face on the suit. Show crisp highlights on the blue hood, lovely bright rim light. It must be a 3D modeled toy flying freely, not a drawing pasted in, not riding any other animal. Keep a delicate trail of glowing stardust arcing behind it towards the balloon. Full character entirely inside frame including horn, little feet and tail, around 29% of image height, in open sky to the right of the title and left of the balloon, keep clear space from the pig nose. Preserve breathing room around everything. No reference guide, no captions, no emote text, no extra characters or words. The original 山顶见！ is the only text. IMAGE 4 is our approved corrected 4:3 poster and shows EXACTLY how the cute blue narwhal mascot should look with stars trailing behind its tail. Use the same 3D design, big face, fully visible horn and both feet as in image 4, placed like that between the title and the balloon but shifted just enough left to avoid the pig nose. Use the wide canvas and original exact 16:9 composition of IMAGE 1.
```

### 卡片

```text
Precise art correction of IMAGE 1. Return just the original polished, finished game key art, original landscape aspect 4:3 (width 1448 and height 1086). Preserve everything in image 1 except the flying character in the upper-right blue sky. Keep EXACT Chinese lettering 山顶见！ with its flag and star, the three round white birds with two-tone black wings, scarves, faces, bird feet, pink pig nose squeaker with 2 holes, orange fruit tea and red megaphone, hillside, wildflowers, sunlight, lake, lighthouse, bridge, balloon, petals and mountain scenery, ALL exactly where they are, crisp, vibrant, faceted 3D. Do not move or repaint the rest.

Remove the entire old purple horizontal flying whale and red bow in the sky. REPLACE it with the SINGLE tiny, adorable 3D flying NARWHAL MASCOT 弥鲸 from the supplied character turnaround in IMAGE 2 and the peek emote IMAGE 3. Model the character faithfully to these references. It is a chubby upright egg-shaped little sky-blue narwhal kigurumi mascot, like a 3D vinyl figure. Floating in a playful, almost upright slight forward lean, flying down-left, in three-quarter FRONT view, head up facing us with both EYES visible. Exactly ONE big warm butter-gold spiral unicorn horn grows from the forehead of the blue hood and points up and slightly forward. Its whole little peach anime face peeks through the ROUND opening in front of the blue suit, large and VERY legible, with a short dark navy blunt bob, bangs, one tiny lavender diamond fish hairclip on viewer's right, two half-lidded amethyst eyes with sparkles and lashes, a tiny happy smile and rosy cheeks. A single little white dot on the outer blue side of the suit. White rounded tummy with fine vertical pale blue ribbing, two outstretched stubby peach mitten arms and two tiny peach feet, and a single small curved light blue fluked tail floating back to the right. Body is a continuous bean from head to feet with no neck. Absolutely no bow, no ribbon and no other face on the suit. Show crisp highlights on the blue hood, lovely bright rim light. It must be a 3D modeled toy flying freely, not a drawing pasted in, not riding any other animal. Keep a delicate trail of glowing stardust arcing behind it towards the balloon. Full character entirely inside frame including horn, little feet and tail, around 28% of image height, in open sky to the right of the title and left of the balloon, keep clear space from the pig nose. Preserve breathing room around everything. No reference guide, no captions, no emote text, no extra characters or words. The original 山顶见！ is the only text.
```

### 图标

```text
Create the ORIGINAL app icon for our hiking game shown in the attached key art. 1:1 SQUARE, full bleed, right to the edges, no rounded frame, no border, NO text and no logo at all. An iconic very close portrait of the SINGLE central round white Sui bird from the poster, same spirited, mock-angry enthusiastic expression as the second image. Simple, extremely bold shapes and tight composition like an excellent polished game icon. Huge white ball of a bird, no separate head, JUST two distinctive black strokes for vertical eyes and their short thick tilted brows, open cheerful orange yellow diamond beak (a dark peach triangular opening inside, small coral tongue). Small 3 pink diagonal cheek dashes on each side. White breast, brilliant vermilion-red orange triangular flying scarf below the beak, small pale yellow diamond button. One little wing with scalloped dark charcoal double feather tip waves from the left edge of the image. Its other wing proudly holds up ONE shiny pink pig-snout-shaped whistle in the lower right just below the bird's right cheek, clearly visible thick sideways oval with two plum dark vertical oval nostrils and a tiny teal loop. No actual pig. The bird fills the frame and dominates it, no feet needed. Preserve asymmetrical tilt and motion. Clean vivid bright cyan to turquoise sky gradient in the upper corners with two tiny cream-yellow sunshine marks to accent the raised wing. Readable even as a 48 px avatar, very high contrast, bright polished illustration with the same sunny gentle 3D shading and subtle faceted highlights as in image 1. No landscape, no busy backgrounds, no mountains, no whale, no other characters, no letters, no human hands, no extra props.
```
