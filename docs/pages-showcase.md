# 禾易遗 · 管理后台完整页面演示图集

> 返回主说明文档：[SE_Admin README](../README.md)

本图集收录了独立管理后台（SE Admin）全部核心工作流的实机截图，涵盖登录、AI 对话审计与越界拒答核查、系统配置、商品/用户/订单治理、模拟钱包/流水/托管对账、私信取证与操作审计日志。

---

## 1. 登录与系统配置

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/login.png" alt="管理员登录" width="100%" />
      <br />
      <strong>管理员登录</strong><br />
      <sub>账号密码 Argon2 校验，首次部署支持引导管理员初始化</sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/settings.png" alt="系统设置" width="100%" />
      <br />
      <strong>系统设置中心</strong><br />
      <sub>统一管理商品分类、违禁词库、AI 供应商配置与 Embedding 测试入口</sub>
    </td>
  </tr>
</table>

---

## 2. AI 对话全链路审计

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/ai-list.png" alt="AI 对话审计列表" width="100%" />
      <br />
      <strong>AI 对话审计列表</strong><br />
      <sub>按用户与对话检索历史「问 AI」会话记录</sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/ai-mugs.png" alt="AI 购物对话时间线" width="100%" />
      <br />
      <strong>购物场景对话时间线</strong><br />
      <sub>完整还原用户多轮找货意图、AI 回复与命中商品</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./demo/ai-refusal.png" alt="AI 越界请求拒答审计" width="75%" />
      <br />
      <strong>安全边界与拒答审计</strong><br />
      <sub>当用户要求助手扮演无关角色时，模型遵循系统约束礼貌拒绝并拉回校园二手购物场景</sub>
    </td>
  </tr>
</table>

---

## 3. 案件中心与申诉凭证审核

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/cases-v2.png" alt="案件中心列表" width="100%" />
      <br />
      <strong>案件中心（邮箱申诉 / 举报 / 争议）</strong><br />
      <sub>聚合展示待处理与历史案件，敏感校园邮箱自动脱敏显示</sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/case-detail-v2.png" alt="邮箱申诉详情与凭证审核" width="100%" />
      <br />
      <strong>申诉详情与图片凭证审核</strong><br />
      <sub>核验用户提交的说明与验证页截图凭证，记录处理人与处置时间</sub>
    </td>
  </tr>
</table>

---

## 4. 商品、用户与订单治理

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/items-on-sale.png" alt="在售商品列表" width="100%" />
      <br />
      <strong>在售商品管理列表</strong><br />
      <sub>按状态检索全站商品，支持审核、下架、恢复与向量索引重建</sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/item-detail.png" alt="管理端商品详情" width="100%" />
      <br />
      <strong>商品详情与治理操作</strong><br />
      <sub>核验商品实拍、分类、成色、价格与卖家信息</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/users.png" alt="用户列表" width="100%" />
      <br />
      <strong>用户管理列表</strong><br />
      <sub>查看校园认证状态、账号状态并快速进入详情</sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/user-buyer.png" alt="用户详情页" width="100%" />
      <br />
      <strong>用户详情与风控视图</strong><br />
      <sub>关联该用户的发布商品、历史订单、钱包与处罚记录</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/orders.png" alt="订单管理列表" width="100%" />
      <br />
      <strong>全站订单列表</strong><br />
      <sub>支持按订单状态筛选与争议介入处理</sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/order-shipped.png" alt="已发货订单详情" width="100%" />
      <br />
      <strong>订单详情 · 已发货</strong>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./demo/order-completed.png" alt="已完成订单详情" width="60%" />
      <br />
      <strong>订单详情 · 已完成</strong>
    </td>
  </tr>
</table>

---

## 5. 模拟钱包、全站流水与模拟托管

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/wallets.png" alt="模拟钱包列表" width="100%" />
      <br />
      <strong>全站模拟钱包列表</strong>
    </td>
    <td align="center" width="50%">
      <img src="./demo/wallet-detail.png" alt="单个用户钱包与流水" width="100%" />
      <br />
      <strong>用户模拟钱包详情与调账</strong>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/transactions.png" alt="全站交易流水" width="100%" />
      <br />
      <strong>全站模拟资金流水</strong><br />
      <sub>清晰区分 <code>payment_hold</code>、<code>settlement</code>、<code>refund</code> 与 <code>admin_adjust</code></sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/escrows.png" alt="模拟托管账户列表" width="100%" />
      <br />
      <strong>模拟担保托管账户</strong><br />
      <sub>实时追踪每笔担保订单的托管状态（<code>held / released / refunded / frozen / closed</code>）</sub>
    </td>
  </tr>
</table>

---

## 6. 私信取证与管理员操作日志

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./demo/conversations.png" alt="私信取证列表" width="100%" />
      <br />
      <strong>争议私信取证列表</strong><br />
      <sub>发生交易纠纷时供管理员调取买卖双方站内沟通记录</sub>
    </td>
    <td align="center" width="50%">
      <img src="./demo/logs.png" alt="管理员操作审计日志" width="100%" />
      <br />
      <strong>管理员操作审计日志</strong><br />
      <sub>全量留痕审核、处罚、裁决与配置变更记录，支持导出</sub>
    </td>
  </tr>
</table>
