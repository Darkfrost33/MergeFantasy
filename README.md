# 合成前线 · 远征订单

二合 + 订单推线的手机竖屏小游戏原型。纯 HTML / Canvas，无外部依赖。

**在线玩（电脑和手机都可以）：https://darkfrost33.github.io/MergeFantasy/**

## 玩法
- 点工坊产兵，相同的两个拖到一起合成。
- 凑齐订单点「出战」，推进战线并赚金币；最右侧是主线。
- 金币用来建设，解锁新战线和新兵种。
- 停手或离开 30 秒，敌军会反扑。

进度保存在各自的浏览器里，不同设备之间不共享。

## 代码
| 文件 | 内容 |
|---|---|
| `rules.js` | 棋盘、魔晶、订单、战线、建设、反扑，数值都在开头 |
| `theatre.js` / `stage.js` | 战场演出与绘制，不影响胜负 |
| `play.js` / `style.css` / `index.html` | 触屏、界面、存档 |
| `art.js` / `shops.js` / `items.js` / `valley.js` | 代码像素画 |

```
node build.cjs                # 生成网页，docs/index.html 就是线上版本
node --test rules.test.cjs theatre.test.cjs
node bot.cjs                  # 机器人试玩，看节奏和魔晶消耗
```
改完后重新构建并推送到 `main`，网址会自动更新。
