# 《青凪港 · 午后太阳雨》

雨落在栈桥的积水里，青凪食堂刚开门。把镜头放低，能看到船底下的小鱼和沉在海床上的旧轮胎。

[下载离线交互版](https://raw.githubusercontent.com/Nekozhe/aonagi-sunshower/main/青凪港.html) · [14 秒演示视频](青凪港.mp4) · [制作提示词](PROMPT.md) · [Gemini 交接](GEMINI.md)

![青凪港在太阳雨中出现彩虹时的全景](青凪港.jpg)

## 看一看

下载 [青凪港.html](青凪港.html) 后用支持 WebGL 2 的浏览器打开。如果 GitHub 显示源码，点击文件页右上角的下载按钮。只需这一个文件，Three.js 已打包在内。

- 左键拖动旋转，滚轮缩放，右键拖动平移，双击回到全景。
- 触摸屏上可单指旋转、双指缩放或平移。
- 动画开始约 9 秒时彩虹最明显，约 16 秒时灯塔光束最亮。两种效果会循环。

| 食堂与栈桥 | 海床剖面 |
| --- | --- |
| ![条纹遮阳篷下的食堂和拉姆汽水售卖机](quay.jpg) | ![小鱼、锚链与水草](dive.jpg) |
| **从另一侧看船队** | **没有彩虹时的初始视角** |
| ![从左侧看灯塔](east.jpg) | ![默认全景](harbor.jpg) |

还有 [背面](back.jpg)、[竖屏](mobile.jpg) 和 [视频中的彩虹帧](rainbow.jpg)。

## 在本地修改

在仓库根目录使用 Node.js 22 或 24 和 npm。只看成品可以跳过这一步。

```sh
npm ci
node build.mjs
```

构建会重新生成 `青凪港.html`。场景使用 Three.js r170，通过代码生成几何、招牌、海面和动画。验证与截图需要本机安装 Google Chrome，导出视频还需要带 libx264 的 FFmpeg。

```sh
node check.mjs
node preview.mjs more
node movie.mjs
```

这些脚本会覆盖相应的截图或视频。各模块职责、相机调试方式和已知局限见 [GEMINI.md](GEMINI.md)。

## 创作参考

灵感来自 [iamdevindeng 的太阳雨小渔港堤岸 · 潮見港](https://github.com/iamdevindeng/threejs-anime-dioramas/tree/main/sunshower-harbor)。青凪港重新设计了场景、招牌和模型，使用独立编写的代码。参考作品的提示词由原作者在其仓库发布。Three.js 的许可声明随离线 HTML 一并保留。
