# Birthday Code 2

这个项目是一个多幕生日网页，入口文件是 `index.html`。

## 本地预览

在项目根目录启动静态服务：

```bash
cd /data1/wwei/birthday-code-2
python3 -m http.server 8010
```

浏览器打开：

```text
http://127.0.0.1:8010/
```

如果你想换端口，比如 `8899`：

```bash
cd /data1/wwei/birthday-code-2
python3 -m http.server 8899
```

然后打开：

```text
http://127.0.0.1:8899/
```

## 停止服务

如果服务是你当前终端直接跑起来的：

```bash
Ctrl + C
```

如果服务已经在后台跑了，可以先查 PID：

```bash
pgrep -af "python3 -m http.server 8010|http.server 8010"
```

再结束它：

```bash
kill <PID>
```

例如：

```bash
kill 93885
```

## 项目结构

- `index.html`
  根入口，负责全局背景音乐播放器和 iframe 切页。
- `html/`
  每一幕的页面文件。
- `js/`
  动画与交互逻辑。
- `css/`
  各页面样式。
- `music/`
  背景音乐文件。
- `video/`
  结尾视频文件。
- `background_pic/`
  当前主要背景图资源。这里在项目里是一个软链接，实际指向上一级目录的 `background_pic`。

## 每一幕文字怎么改

### 第一幕：开场信封页

文件：

- `html/登录.html`

可以改的文字：

- 标题：`<h1 class="entry-title">学妹生日快乐！</h1>`
- 提示：`<div class="entry-hint">轻点这封信</div>`

### 第二幕：粒子字页面

文件：

- `js/indexl.js`

可改位置：

- `S.UI.simulate('学妹生日快乐！');`

这会决定“轻点信封”之后那一幕显示什么字。

### 第三幕：蛋糕页

文件：

- `html/生日蛋糕.html`

这一幕主要是蛋糕动画，文字不多；如果你想改按钮文案，需要看：

- `class="journey-link"` 的文字

对应样式在：

- `css/styless.css`

### 第四幕：信封正文页

文件：

- `js/信封.js`

这里最重要，有两段数组：

- `pageOneBlocks`
- `pageTwoBlocks`

例子：

```js
const pageOneBlocks = [
    { text: 'to 卢胤君', className: 'letter-greeting' },
    { text: '......' }
];
```

你可以直接改：

- 称呼：`to 卢胤君`
- 第一页正文
- 第二页正文
- 右下角落款日期
- 落款文字

如果你想改正文的字体、页边距、行距，看：

- `css/信封.css`

重点类名：

- `.letter-page-body`
- `.letter-page-body p.letter-greeting`
- `.letter-page-inner`

### 第五幕：贺卡页

文件：

- `html/贺卡.html`

可改文字位置：

- 标题：`<h1 class="greeting-header">To: 卢学妹</h1>`
- 祝福正文：`<span class="paper-line">...</span>`

左边大图也在这里改：

- `<img src="../background_pic/微信图片_20260505210121.jpg" ...>`

### 第六幕：烟花落字页

文件：

- `html/彩蛋原版.html`

可改位置：

```js
text: '生日快乐~'
```

这会决定烟花最后拼出的文字。

### 第七幕：结尾视频页

文件：

- `html/结尾.html`

现在这页已经尽量收成纯视频了，周围提示文字基本都去掉了。

要改视频文件的话，看：

```html
<source src="../video/结尾视频.mp4" type="video/mp4">
```

## 音乐怎么改

全局背景音乐由根目录：

- `index.html`

里的 `BirthdayBgmController.init({...})` 管理。

当前歌单配置在这里：

```js
playlist: [
  {
    title: 'Happy Birthday',
    artist: 'Opening Theme',
    rootSrc: './music/happy birthday.mp3'
  },
  {
    title: '认真的雪',
    artist: '薛之谦',
    rootSrc: './music/xue-serious-snow.mp3',
    rootFallbackSrc: './music/月球下的人.mp3'
  }
]
```

场景和音乐切换关系也在这里：

```js
scenes: {
  login: 0,
  particle: 1,
  cake: 1,
  letter: 1,
  card: 1,
  easter: 1
}
```

如果 `music/xue-serious-snow.mp3` 不存在，就会退回到 `月球下的人.mp3`。

## 背景图怎么改

当前主要背景图都改成了：

- `background_pic/微信图片_*.jpg`

常见位置：

- 根页背景：`index.html`
- 第二幕背景：`html/index1.html`
- 蛋糕页背景：`css/styless.css`
- 信封页背景：`css/信封.css`
- 贺卡页背景：`html/贺卡.html`
- 烟花页背景：`html/彩蛋原版.html`
- 结尾页背景：`html/结尾.html`

## 结尾视频说明

当前项目里实际播放的是：

- `video/结尾视频.mp4`

这个版本已经被裁到约 5 分钟，并做过 `faststart` 处理，浏览器拖动快进会更稳定。

备份文件：

- `video/结尾视频_full_backup.mp4`
- `video/结尾视频_pre_faststart_backup.mp4`

## 修改后如何立即看到效果

改完文件后，浏览器里强制刷新：

```text
Ctrl + Shift + R
```

如果还是旧效果，通常是：

- 本地服务没重启
- 浏览器缓存还在
- 改的是错误文件

最稳妥的做法是：

1. 停掉服务
2. 重新运行 `python3 -m http.server 8010`
3. 再强刷页面
