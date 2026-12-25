合成前线 · 远征订单（原型）
双击 outputs/Starvale-Orders.html 即玩，进度自动存在浏览器里。

rules.js    棋盘、体力、订单、战线、建设。调数值只改这里：MAP 初始棋盘，REGIONS 战线与订单，PROJECTS 金币建设
theatre.js  战场纯演出，不影响胜负
play.js     触屏、界面、存档    stage.js  战场绘制
art.js / items.js / valley.js  沿用原版美术，items.js 新增金币、木料、屋架、藤蔓、木箱

node work/orders/build.cjs              生成网页
node --test work/orders/rules.test.cjs  规则测试
node work/orders/bot.cjs                机器人试玩 40 局，看节奏
