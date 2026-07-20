# 霓虹武装：双人对决 / Neon Arsenal

一款无需安装依赖的本地双人霓虹风 2D 射击游戏。

A dependency-free, neon-style local multiplayer 2D shooter.

[中文](#中文说明) · [English](#english)

## 中文说明

### 特色

- 支持“手柄 + 键鼠”和“双键盘”两种控制方案
- 霰弹、激光、火箭、冰晶和战术长枪五种拾取武器
- 每种拾取武器拥有 5 次开火次数和独立大招效果
- 闪现、补血包、大招能量继承和慢动作终结
- 四种随机回合规则：标准竞技、极速协议、高能空投和致命交火
- 护盾补给、连击奖励，以及 45 秒后不断收缩的决胜风暴
- 支持 Gamepad Haptics 手柄震动反馈

### 操作

- 默认“手柄 + 键鼠”模式：玩家一使用左摇杆移动并决定闪现方向，自动瞄准对手，`RT` 射击、`LT` 闪现、`Y` 大招；玩家二使用 `WASD` 移动、鼠标瞄准、鼠标左键射击、鼠标右键闪现、`空格` 释放大招
- “双键盘”模式：玩家一使用 `WASD`、`空格`、`左 Shift`、`F`；玩家二使用方向键、`+`、`右 Shift`、`8`
- `P`：暂停或继续

控制方案可在游戏开始前从主界面切换。绿色补血包恢复 32 点生命，蓝色护盾包提供 30 点额外护盾。连续命中会提高大招获取效率，五连击额外恢复 6 点生命。大招能量会继承到同一场比赛的下一回合；回合超过 45 秒后，安全区将持续收缩。先赢得三回合的玩家获胜。

飞智八爪鱼 4 推荐使用 XInput 模式。浏览器支持 Gamepad Haptics 时，玩家一释放大招或被大招命中会触发震动。

### 运行

直接双击 `index.html`，或使用任意静态文件服务器打开项目目录。

## English

### Features

- Two control presets: gamepad + keyboard/mouse, or dual keyboard
- Five pickup weapons: shotgun, laser, rocket launcher, frost crystal, and tactical rifle
- Five shots per pickup weapon, each with a unique ultimate ability
- Blink movement, health packs, persistent ultimate charge, and slow-motion finishers
- Four random round modifiers, shield pickups, combo rewards, and a shrinking sudden-death storm
- Gamepad Haptics support for compatible controllers and browsers

### Controls

- **Gamepad + keyboard/mouse:** Player 1 moves and chooses the blink direction with the left stick, automatically aims at the opponent, shoots with `RT`, blinks with `LT`, and uses the ultimate with `Y`. Player 2 moves with `WASD`, aims with the mouse, shoots with the left mouse button, blinks with the right mouse button, and uses the ultimate with `Space`.
- **Dual keyboard:** Player 1 uses `WASD`, `Space`, `Left Shift`, and `F`. Player 2 uses the arrow keys, `+`, `Right Shift`, and `8`.
- `P`: Pause or resume.

Control presets can be selected from the main menu. Green health packs restore 32 HP, while blue shield pickups grant 30 shield. Consecutive hits improve ultimate gain and a five-hit combo restores 6 HP. Ultimate charge carries over between rounds. After 45 seconds, a shrinking storm forces both players toward the center. The first player to win three rounds wins the match.

For the Flydigi APEX 4, XInput mode is recommended. If the browser exposes Gamepad Haptics, the controller vibrates when Player 1 casts an ultimate or is hit by one.

### Run

Open `index.html` directly, or serve the project directory with any static file server.
