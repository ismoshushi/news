# 信息雷达 · 每日简报

每天早上七点，四条线扫一遍：AI 快讯、技术深度、投资简报、副业与创作。

每条打分（0–10），只收 7 分及以上；数字核实过，二手数字标注「未核实」；每条带可打开的原文链接。同一事件只留一条。

投资简报只整理公开信息，不针对任何个人，不构成任何投资建议。

## 结构

- `index.html` — 页面入口
- `assets/style.css` / `assets/app.js` — 样式与交互（四线筛选、日期切换、搜索）
- `data/briefings.json` — 全部简报数据，按日期倒序
- `dalao/` — 投资大佬跟踪资料归档（按大佬分目录，暂不接入网页，详见 `dalao/README.md`）

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 更新数据

往 `data/briefings.json` 的 `briefings` 数组最前面加一期即可，字段口径：

```json
{
  "date": "2026-12-17",
  "summary": "一句话今日要点",
  "counts": { "ai": 6, "tech": 5, "invest": 5, "side": 5, "total": 21 },
  "items": [
    {
      "track": "ai | tech | invest | side",
      "title": "标题",
      "score": 9,
      "summary": "摘要",
      "extra": "补充解读（投资线固定写不构成投资建议）",
      "source": "来源名",
      "sourceUrl": "原文链接"
    }
  ]
}
```

站长 [@idsahm](https://x.com/idsahm)
