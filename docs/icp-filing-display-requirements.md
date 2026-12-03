# ICP 备案号展示要求（官方依据）

核对日期：`2026-09-01` · 适用范围：中国大陆非经营性互联网信息服务（仅作工程合规整理，不构成法律意见）。

## 合规展示检查流程

```mermaid
flowchart LR
  Home["主页底部\n整页可见居中位置"] --> Text["正常可见文本展示备案号\n(如 蜀ICP备2026050765号)"]
  Text --> Link["直链工信部备案系统\nhttps://beian.miit.gov.cn/"]
  Link --> Pass["满足可见公示与核验要求"]
  Hidden["display:none / 移出视口 /\n仅 meta 或爬虫可见"] -. "不合规" .-> Fail["未向公众标明"]
```

## 核心规则与官方依据

| 检查项 | 结论 | 官方依据 |
| --- | --- | --- |
| 是否必须展示 | **必须。** 主页显著位置标明备案编号 | [《互联网信息服务管理办法》第十二条](https://www.miit.gov.cn/zwgk/zcwj/flfg/art/2020/art_4c6a91eb93c34a6e8adc5852f9b56fd1.html) |
| 展示位置 | **主页底部中央位置**（桌面与移动端均相对整页页脚可见居中，不宜仅放多栏中的某一侧栏） | [《非经营性互联网信息服务备案管理办法》第十三条](https://www.miit.gov.cn/gyhxxhb/jgsj/cyzcyfgs/bmgz/xxtxl/art/2024/art_84a0cfa0ebd049bbbe751dca9a008e56.html) |
| 是否必须加链接 | **必须。** 链接至工信部备案管理系统 `https://beian.miit.gov.cn` | [办法第十三条](https://www.miit.gov.cn/gyhxxhb/jgsj/cyzcyfgs/bmgz/xxtxl/art/2024/art_84a0cfa0ebd049bbbe751dca9a008e56.html)；[工信部甘肃管局办事指南](https://gsca.miit.gov.cn/bsfw/bszn/art/2020/art_82d75f07581447f5a8cf74db402554f2.html) |
| 仅爬虫 / HTML 可见 | **不应视为合规。** 规章要求向公众“标明”供查询核对，隐藏元素或仅写 meta 不能满足 | [管理办法第十二条](https://www.miit.gov.cn/zwgk/zcwj/flfg/art/2020/art_4c6a91eb93c34a6e8adc5852f9b56fd1.html)；[备案办法第十三条](https://www.miit.gov.cn/gyhxxhb/jgsj/cyzcyfgs/bmgz/xxtxl/art/2024/art_84a0cfa0ebd049bbbe751dca9a008e56.html) |

## 本站实现

| 配置 / 组件 | 实现方式 |
| --- | --- |
| [site.config.js](../site.config.js) | `footer.icpRegistration` 配置 `{ label, url }`（`https://beian.miit.gov.cn/`） |
| [app/footer.tsx](../app/footer.tsx) | 在整页页脚底部居中以正常可见文本渲染直达链接（现行条文未限定必须使用“工业和信息化部备案管理系统”固定文案；如需最严字面呈现，可在备案号下方另加该链接） |

## 罚则与 2024 修订边界

| 情形 | 处罚 / 政策边界 | 官方依据 |
| --- | --- | --- |
| 未在主页标明备案号 | 责令改正，并处 `5,000–50,000` 元罚款 | [《互联网信息服务管理办法》第二十二条](https://www.miit.gov.cn/zwgk/zcwj/flfg/art/2020/art_4c6a91eb93c34a6e8adc5852f9b56fd1.html) |
| 未链接工信部备案管理系统 | 责令限期改正；逾期不改处 `5,000–10,000` 元罚款 | [《非经营性互联网信息服务备案管理办法》第二十五条](https://www.miit.gov.cn/gyhxxhb/jgsj/cyzcyfgs/bmgz/xxtxl/art/2024/art_84a0cfa0ebd049bbbe751dca9a008e56.html) |
| 2024 年第 68 号令修订 | 取消了网站目录放置“备案电子验证标识”的要求，**未取消**备案号可见展示、底部居中及链接要求 | [工信部第 68 号令官方解读](https://www.miit.gov.cn/jgsj/zfs/gzdt/art/2024/art_a601a4e8a9d54cdb9369a24812d5ec91.html) |
