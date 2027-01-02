# VSep 1.1 发布交接

交接日期：2027-01-02  
交给：负责发布的 agent  
范围：把已经完成的 VSep 1.1 发到 App Store，并让官网、帮助页、指南与上线后的真实行为一致。

这份文档写于发布前核对。核对时，美国 App Store 仍显示 **1.0.2**，发布日期 2026-04-10。网站仓库 `/Users/hohbandlee/Projects/artligent.com` 里没有 VSep 的 Xcode 工程。`deploy.sh` 注释提到的 `~/Projects/VSep` 当前不存在。接手后先定位工程和 1.1 的实测记录，再开始提交。

## 1. 1.1 是什么

1.1 是性能和稳定性版本。继续使用现有两轨 CoreML 模型：人声一轨，伴奏一轨。音频留在设备上。

1.1 应已完成的行为：

1. 分块推理。按十几秒一块送进模型，块与块重叠后拼接。
2. 流式写盘。算完一块就追加写入，两整轨 PCM 不长期留在内存里。
3. 模型只加载一次。第一次分离前预热，后续歌曲复用。
4. 采样率只转换一次。解码、模型输入、导出对齐到模型训练时的采样率。
5. 计算单元按实测选择 Neural Engine、GPU 或 CPU。
6. 锁屏后续跑。处理中锁屏，任务继续；App 被系统结束后，下次打开从当前片段接着做。
7. 结果缓存。同一源文件再次打开时直接播放已有结果；源文件变了要重新分离。
8. 进度按已完成片段计算。

合格线：

- 在 iPhone 11、iPhone 13、iPhone 15 上，用同一首约 3 分 30 秒的歌，留下 1.0.2 和 1.1 的耗时、峰值内存、是否做完。
- 6–8 分钟的歌能做完。
- 做到一半锁屏，回到 App 后任务能完成，已完成片段不重算。
- 峰值内存不再把 App 杀掉。
- 接缝没有明显爆音。至少抽查一首流行人声、一首说唱、一首和声多的歌。
- 若 3–4 分钟歌曲的耗时从 30–60 秒降到大约 40 秒，只把实测数字写进更新说明和官网。没有实测就继续用 30–60 秒。

1.2 才做，这次发布不要带上：

- 三路试听、人声比例、变速、变调、A–B 循环
- M4A 导出
- 内购改名为 VSep Pro
- 六轨、MIDI、歌词
- 订阅、云端高质量、统计 SDK、独立 Mac App
- 为搜索改标题、副标题、关键词、主分类

## 2. 当前公开事实

这些是 2027-01-02 核对过的线上状态。发布文案必须和 1.1 的真实行为一致。

| 项目 | 当前值 |
| --- | --- |
| App Store | https://apps.apple.com/us/app/vsep/id6759715582 |
| Bundle ID | `com.vsep.VSep` |
| 线上版本 | 1.0.2，2026-04-10 |
| 包体 | 约 61.4 MB |
| 系统 | iOS 16+；建议 A12 及更新，即 iPhone XS 及以后 |
| 导入 | MP3、AAC、WAV。DRM 购买曲不能处理 |
| 导出 | 44.1 kHz 立体声 WAV |
| 耗时口径 | 常见 3–4 分钟歌曲在较新 iPhone 上大约 30–60 秒 |
| 价格 | 免费下载；内购一项，名称 “VSep”，$1.99 |
| 评分 | 美国店 5.0，2 个评分，无文字评论。英国店、日本店 0 个评分 |
| 中国区 | iTunes lookup `country=cn` 返回 0 条 |
| 开发者显示名 | 哲 管 |
| 分类 | 主分类 Utilities，副分类 Music |
| 语言 | English、Simplified Chinese |
| 隐私 | Data Not Collected |
| 官网 | https://artligent.com/vsep.html ，中文 https://artligent.com/vsep-cn.html |
| 支持邮箱 | hohband003@163.com |

App Store 描述里仍有这句，和官网口径不一致：

> Our AI analyzes and separates the audio in seconds

官网、帮助页、四篇指南已经改成 30–60 秒。1.1 提交时，把商店描述改成同一口径。不要写 “in seconds”“几秒”“5 秒”。

## 3. 接手后先做的核对

按顺序做。任何一项对不上，停下来告诉用户，不要提交审核。

1. 找到 VSep Xcode 工程。确认 Bundle ID 是 `com.vsep.VSep`，版本号将升到 `1.1`，build 号大于当前线上 build。
2. 读 1.1 的改动和测试结果。确认第 1 节的 8 项行为和合格线都有记录。缺实测就先补测，不要用估计值写文案。
3. 在真机上走一遍：导入一首无 DRM 的 MP3 或 WAV，分离，导出两份 44.1 kHz WAV，锁屏后续跑，再次打开同一首歌走缓存。
4. 用一首 DRM 曲确认失败提示仍然清楚。
5. 确认 1.1 没有加入统计 SDK、账号、上传、广告。隐私标签继续是 Data Not Collected。
6. 确认这次没有把 1.2 的播放器功能或商店改名塞进构建。

没有真机、没有工程、或合格线没有证据时，发布工作停在这里。

## 4. App Store Connect

登录、双重认证、上传构建、点提交审核，需要用户本人完成。agent 可以准备文案、核对页面、在用户登录后操作浏览器。不要索要或粘贴密码。

提交前准备：

- 版本号：`1.1`
- 英文更新说明，按实测写，例如：

```text
Longer songs finish more reliably. Separation continues if you lock the iPhone, and opening the same song again reuses the saved result. A typical 3–4 minute song still takes about 30–60 seconds on a modern iPhone.
```

若实测已经稳定快于这个区间，把最后一句换成实测区间。没有变快就保留 30–60 秒。

- 中文更新说明：

```text
更长的歌曲也能更稳定地做完。锁屏后分离会继续，再次打开同一首歌会直接使用已保存的结果。常见 3–4 分钟歌曲在较新的 iPhone 上大约需要 30–60 秒。
```

- 描述：删掉 “in seconds”，改成与官网一致的 30–60 秒。其余功能描述保持两轨、离线、WAV 导出。
- 截图：1.1 若没有改界面，沿用现有截图。若进度、锁屏或结果页变了，用新构建重拍 iPhone 和 iPad 截图。
- 审核备注：说明这是本地 CoreML 两轨分离，无账号，无网络上传。提供一首无 DRM 的测试音频说明，或写明审核员可用 Files 里的自备歌曲。
- 出口合规、隐私、年龄分级：与 1.0.2 保持一致，除非 1.1 真的改了数据收集。

提交后记录：构建号、提交时间、审核状态。被拒时只改被指出的问题，再交一次。

## 5. 官网

官网仓库：`/Users/hohbandlee/Projects/artligent.com`

1.1 若仍是两轨、WAV、30–60 秒，官网功能句可以不动。需要改的只有实测后已经不成立的句子，例如耗时、后台/锁屏、长歌失败、再次打开是否重算。

若要改，这些文件里的 VSep 事实要一起改，中英文都要改：

- `vsep.html`、`vsep-cn.html`
- `support.html`、`support-cn.html`
- `guides/offline-vocal-remover-iphone.html`、`guides/offline-vocal-remover-iphone-cn.html`
- `guides/karaoke-track-maker-iphone.html`、`guides/karaoke-track-maker-iphone-cn.html`
- `guides/extract-acapella-iphone.html`、`guides/extract-acapella-iphone-cn.html`
- `guides/make-instrumental-iphone.html`、`guides/make-instrumental-iphone-cn.html`
- `llms.txt`、`llms-full.txt`
- `sitemap.xml` 里被改页面的 `lastmod`

帮助页目前写着处理可在后台继续。1.1 若补上了锁屏续跑，可以把这句写具体。没有做成的能力不要写上去。

发布官网：

```bash
cd /Users/hohbandlee/Projects/artligent.com
./deploy.sh --dry-run
./deploy.sh
./indexnow.sh
```

`deploy.sh` 会先备份源站，再 rsync。它使用 `--delete`；若预览里出现删除，脚本会中止。不要改 nginx、DNS 或服务器配置。

部署后用浏览器打开英文和中文的 VSep 页、支持页，以及至少一篇指南，确认耗时和锁屏相关句子与 1.1 一致。

Search Console 属性是 `https://artligent.com/`。官网有改动时，重新提交 `sitemap.xml`，并对改过的 URL 做检查。2027-01-02 当天，URL 检查的“请求编入索引”已经用完当日配额；若再次遇到 Quota Exceeded，记下 URL，第二天再请求。

## 6. 上线后

App Store 显示 1.1 之后：

1. 打开 https://apps.apple.com/us/app/vsep/id6759715582 ，确认版本号、更新说明、描述里的耗时。
2. 用 iTunes lookup 再核一次：`https://itunes.apple.com/lookup?id=6759715582&country=us`
3. 若官网改过，确认线上页面已是新文案。
4. 把结果交给用户：版本、构建号、审核状态、官网是否已部署、还没完成的人工步骤。

## 7. 工作规则

- 用户没有明确要求时，不要 git commit，不要 push。
- 不要把 1.2 的功能或商店改名算进这次发布。
- 文案只写测到的行为。
- 登录、验证码、上传构建、最终提交审核，交给用户。
- 做完后回报：1.1 是否达到合格线、提交了什么、官网改了哪些文件、哪些步骤在等用户。
