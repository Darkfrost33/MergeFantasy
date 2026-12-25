合成前线 · 远征订单（原型）
双击 outputs/Starvale-Orders.html 即玩，进度自动存在浏览器里。

rules.js    棋盘、体力、订单、战线、建设。调数值只改这里：MAP 初始棋盘，REGIONS 战线与订单，PROJECTS 金币建设
            魔晶：CAP 上限与开局量，COST 每次产兵消耗，REGEN 几秒恢复 1 点，POTION 药水，BOSS_ENERGY 攻塔奖励，AID 第一关兜底补给，SECOND 进第二关时补到多少
            反扑节奏：IDLE 停手秒数，PUSH 每几秒退一步，HOLD 需守住几张；DEFEND 防守订单
shops.js    五座工坊的像素画
theatre.js  战场纯演出与站位，不影响胜负
play.js     触屏、界面、存档    stage.js  战场绘制
art.js / items.js / valley.js  沿用原版美术，items.js 新增金币、木料、屋架、藤蔓、木箱

node work/orders/build.cjs              生成网页
node --test work/orders/rules.test.cjs  规则测试
node --test work/orders/theatre.test.cjs  战场站位测试
node work/orders/bot.cjs                机器人试玩 40 局，看节奏

版本记录在 work/orders-history.bundle，可用 git clone work/orders-history.bundle 取出
