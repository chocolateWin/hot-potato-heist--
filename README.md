# hot-potato-heist--

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2FchocolateWin%2Fhot-potato-heist--)

## 公网联机版一键部署

点击上方 **Deploy to Render**，即可创建同时承载网页与 WebSocket 房间服务的公网版本。

- 区域：新加坡
- 构建命令：`npm ci && npm run build`
- 启动命令：`npm start`
- 健康检查：`/healthz`
- 实例：单实例（房间状态保存在服务器内存中）
- 公网协议：页面使用 HTTPS，联机自动使用 WSS
- 静态资源：分文件加载，支持浏览器缓存与 ETag

首次进入免费实例可能需要等待冷启动；部署完成后直接分享 Render 提供的 `onrender.com` 地址即可联机。

## 完整游戏源码

仓库现已包含《烫手山芋大劫案》v12.5.0 的单机版、局域网联机服务器、三张地图、六名角色素材和完整构建脚本。比赛中可以随时打开游戏菜单，选择返回准备大厅或退出到首页；联机玩家离开时会安全结束本局，避免留下幽灵玩家或卡住房间。

- 单机游玩：下载后直接打开 `index.html`
- 局域网联机：Windows 双击 `启动联机服务器.bat`
- 开发与完整按键说明：查看 [GAME_GUIDE.md](./GAME_GUIDE.md)

一个常见的想法是：努力就能变强。积累金币、升级技能、然后碾压下一关。  如果你什么都带不走呢？  每关金币归零，技能重置，形态退回原点。你只有60秒，靠当场捡到的几枚硬币活下来。  这关可能是毒雾收缩，可能是炸弹预警，可能是重力翻转。规则每次不同，你猜不到下一次是什么。  毒雾逼近时你得学会放弃。炸弹落下的瞬间你得赌。重力翻转那一刻，你的反应会先于大脑出错。  你的对手也在做同样的事。你们很快会发现，淘汰对方最快的方式不是攻击——是让对方无路可走。  活过60秒。一局结束。  下一关？你还是那个身无分文的人。  新的规则，还是不知道。


<img width="1853" height="1272" alt="lQLPKH2B79LTx8fNBPjNBz2wwhVcI1yxjyIKZRLqEiedAA_1853_1272" src="https://github.com/user-attachments/assets/a3034d5f-3edc-4850-aeb0-448589a74b4a" />
<img width="1800" height="1245" alt="lQLPJwNkanHwX0fNBN3NBwiwO6VYffkogiQKZRL1nL_wAA_1800_1245" src="https://github.com/user-attachments/assets/84b2981c-472e-4caa-8bf2-7a1ba1f89813" />
<img width="1671" height="1122" alt="lQLPJyHy-qce9UfNBGLNBoewkP-TeBIM49EKZRMCrzeeAA_1671_1122" src="https://github.com/user-attachments/assets/c1251d13-5773-44b6-8a0e-548d2768f75c" />
<img width="1696" height="1061" alt="lQLPJwQjaLloG8fNBCXNBqCwnP6hMUW91L0KZRMLsM1MAA_1696_1061" src="https://github.com/user-attachments/assets/516c4d0b-5e2d-45d9-8349-05fd47ea3218" />
<img width="1836" height="1303" alt="lQLPJwMSj6BpdkfNBRfNByyw8iy3M-JDKpwKZRMZgQW2AA_1836_1303" src="https://github.com/user-attachments/assets/1ba810a0-7f2e-487f-84ca-6cfa8c693298" />

烫手山芋大劫案
一款每关重置、公平竞技的本地多人同屏生存闯关游戏
2~4人同屏 · 60秒一局 · 最后一人存活过关

🎮 这是什么游戏？
每关金币归零，技能重置，形态退回原点。
你只有60秒，靠当场捡到的几枚硬币活下来。规则每关不同，你永远猜不到下一次。
过关条件：全场只剩最后一个玩家存活。

🗺️ 五关
• 第一关 · 熔岩地板：地面随机变红，踩到扣血
• 第二关 · 炸弹雨：天空掉落炸弹，预警圈躲避
• 第三关 · 重力反转：左右↔上下交替反转
• 第四关 · 回声定位：全屏可见，名字隐藏，脉冲探敌
• 第五关 · 终极混战：所有机制同时生效

🎯 角色与技能
六个物品拟人角色：高脚杯、烛台、茶壶、怀表、扑克牌、铃铛
每个角色 3个固定技能 × 3个等级，需用本关金币购买/升级。

⌨️ 操作
P1： WASD移动，空格跳跃，F投掷，Q加速，G/H/Y技能
P2： 方向键移动，0跳跃，Enter投掷，1加速，K/L/O技能
