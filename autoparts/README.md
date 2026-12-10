# 汽配协作台 · 独立在线版

此目录是独立应用，可部署到 Netlify。成员使用各自邮箱和密码登录，不需要 ChatGPT 或 GitHub 账号。仓库原有 Astro 模板保持不变。

功能：客户多订单、订单多配件、品牌与品类筛选、全站关键词搜索、货品及物流成本和利润、预付款与后续收款、客户消费排名、送礼记录、JSON 备份导入导出，以及可拖动的总利润小浮窗。数据每 5 秒同步；汇率每周一北京时间09:00更新（Netlify 定时任务）；访问时也会补齐漏过的本周更新，来源失败保留上次报价并提示。

## 上线步骤

1. 在 Netlify 选择 **Add new project → Import an existing project → GitHub**，选择 `Huan001201/Huan1201`。
2. 选择包含本目录的分支。**Base directory 填 `autoparts`**，Build command 为 `npm run build`，Publish directory 为 `public`，Functions directory 为 `netlify/functions`。使用此目录的 `netlify.toml`，Node.js 22。该应用不适用于仅支持静态网页的 GitHub Pages。
3. 首次部署后，打开 `https://你的Netlify域名/setup.html`。在自己浏览器里为你和广州同事生成独立账号配置。**此页不发送密码、不直接创建账号**。
4. 把生成的 `APP_MEMBERS` 和 `SESSION_SECRET` 填到 Netlify **Environment variables** 中，作用域包含 **Functions**，然后重新部署。不要使用 `PUBLIC_` 前缀，不要把真实配置提交到 GitHub，也不要在聊天里发送密码。
5. 打开 `/login.html` 登录，通过私密渠道把各自密码交给成员。成员无需 Netlify 账号。

如果首次部署打开了 Astro 模板，说明 Base directory 没有设为 `autoparts`。如果直接看到 404 或登录提示服务尚未就绪，请检查 Functions 是否部署、Node 是否为 22，以及是否使用了此目录的配置。

### 增加成员、重置密码、移除成员

打开 `/setup.html`，先导入目前配置的 APP_MEMBERS，再添加或更新同邮箱成员；复制完整新配置到 Netlify 后重新部署。移除成员时从 APP_MEMBERS 中删除该项。移除账号、改密码或更换 SESSION_SECRET 会使相关会话失效；SESSION_SECRET 更换会使所有人重新登录。

## 数据与隐私

- 订单数据存放在该 Netlify 网站独立的私密 Blobs 存储，不写入 GitHub；浏览器不能直接访问存储。服务器逐次验证成员会话。
- 使用站点级持久存储，普通重新部署保留数据。创建另一个 Netlify 网站不会自动迁移数据，需要备份导入。不要删除网站或 Blobs 数据。
- 工作区保存使用强一致读取和 ETag 条件写入；同事同时编辑会返回冲突，不会静默覆盖。操作日志与订单同一次写入。
- 默认没有演示订单、默认账号、默认密码或开放注册。环境变量未配置时拒绝读取和保存数据。
- 仅允许同源 JSON 写入。会话 Cookie 使用 Secure、HttpOnly、SameSite=Lax，12 小时失效；登录有持久化频率限制。
- 完整备份是包含客户及财务数据的未加密 JSON，请妥善保管。支持原在线版 `autoparts-online-v2` 和旧离线版备份。旧离线单无财务字段，导入后标记金额待补录，暂不计入利润；不覆盖同号订单。
- 总利润是人民币订单利润合计，含未完成订单预计利润；不含已取消和金额待补录订单，未扣送礼等经营费用。汇率不自动重算已保存金额。暂不支持部分退款核算。

## 汇率

顶部紧凑显示 `1 USD = … 人民币` 与 `1 BYN = … 人民币`。美元取中国银行现汇卖出价，原单位为每100美元的人民币价，显示时除以100；白俄罗斯卢布按人民币参考价倒数换算。白俄罗斯卢布不是俄罗斯卢布，当前中行公开牌价没有 BYN，使用白俄罗斯国家银行每日官方参考价，并标明不同来源和生效日期。上游停更、周末或连接失败时不会编造新报价。

原始来源：
- https://www.boc.cn/sourcedb/whpj/
- https://api.nbrb.by/exrates/rates/CNY?parammode=2

## 迁移原网站的数据

先在原网站点击“备份”，登录此独立版再点击“导入”。本次提交只包含程序，没有上传任何真实订单、财务数据、账号配置或部署密钥。

## 检查

```sh
cd autoparts
npm ci
npm test
npm run build
```

部署预览时，建议使用单独的测试 Netlify 网站和测试成员配置；共享同一 Netlify 网站存储的不同部署会看到同一工作区数据。Netlify 的托管、Functions 和 Blobs 用量遵循你账户的套餐与收费规则。

总利润浮窗默认在工作台中下部，可拖到空白处；聚焦浮窗标题后可用方向键移动，Home 键恢复默认位置。位置只保存到当前浏览器，不改变订单数据。顶部全站搜索缩小并放在右上角。每周更新失败时最多每小时补试一次；一旦获得完整本周报价，不再重复抓取。
