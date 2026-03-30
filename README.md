# 🐾 毛孩子健康助手 - 微信小程序

> AI 诊断 + 健康档案 + 宠物社交 Web 5.0

**技术栈**：微信小程序原生开发 + 云开发（免服务器）+ AI 能力

---

## 🚀 快速开始

### 第一步：云开发环境配置（必须）

1. 打开 [微信公众平台](https://mp.weixin.qq.com/) 登录你的小程序
2. 进入「云开发」→ 创建环境（免费版即可）
3. 复制**环境 ID**（格式如：`pet-assistant-xxxxxxxx`）

### 第二步：配置 AppID

1. 打开 `project.config.json`
2. 把 `"YOUR_APPID"` 替换为你的小程序 AppID

### 第三步：初始化云函数

1. 打开微信开发者工具
2. 在「云函数」目录上右键 → "上传并部署所有云函数"
3. 等待部署完成（会自动安装依赖）

### 第四步：初始化数据库集合

在云开发控制台 → 「数据库」创建以下集合：
- `pets`（宠物档案）
- `reminders`（健康提醒）
- `posts`（社区帖子）
- `comments`（评论）
- `likes`（点赞）
- `diagnosis_history`（诊断历史）

---

## 📁 项目结构

```
pet-assistant/
├── miniprogram/                   # 小程序主目录
│   ├── app.js                     # 全局入口 + 云开发初始化
│   ├── app.json                   # 全局配置
│   ├── app.wxss                   # 全局样式
│   ├── images/                    # 图片资源（图标等）
│   └── pages/
│       ├── index/                 # 首页
│       ├── diagnosis/             # AI看图诊断（核心）
│       ├── community/             # 宠物社区
│       ├── reminder/             # 健康提醒
│       └── pet-profile/          # 宠物档案
│
└── cloud/                        # 云函数目录
    ├── pet-records/              # 宠物档案 CRUD
    ├── diagnosis-ai/            # AI 看图诊断
    ├── reminders/               # 提醒管理
    ├── community/               # 社区功能
    └── ai-reply/                # AI 宠物回复
```

---

## 🎯 核心功能

| 模块 | 功能 | 状态 |
|------|------|------|
| 🔬 AI 看图诊断 | 6种诊断类型 + AI分析 + 分级建议 | ✅ 完成 |
| 📋 宠物档案 | CRUD + 疫苗/驱虫记录 | ✅ 完成 |
| ⏰ 健康提醒 | 添加/完成/删除 + 订阅消息 | ✅ 完成 |
| 🌟 宠物社交 | 发帖/点赞/评论 + AI宠物回复 | ✅ 完成 |
| 📖 相似案例 | 小红书内容聚合（需接入）| 🔜 待开发 |

---

## 🔧 云函数说明

### pet-records（宠物档案）
```
添加宠物：action='add'
更新宠物：action='update'  
删除宠物：action='delete'
获取宠物：action='get'
宠物列表：action='list'
添加记录：action='addRecord'
```

### diagnosis-ai（AI 诊断）
```
调用方式：wx.cloud.callFunction({ name: 'diagnosis-ai', data: { type, imagePath } })
type: skin | eye | stool | behavior | mouth | ear
```

### reminders（提醒管理）
```
添加提醒：action='add'
更新提醒：action='update'
删除提醒：action='delete'
标记完成：action='markDone'
提醒列表：action='list'
即将到期：action='upcoming'
```

### community（社区）
```
发帖：action='post'
点赞：action='like'
评论：action='comment'
动态：action='feed'
话题：action='getTopics'
```

---

## 💡 AI 能力配置

### 腾讯云 AI 视觉（看图诊断）
1. 开通 [腾讯云 TIAP 服务](https://console.cloud.tencent.com/tiia)
2. 在云函数 `diagnosis-ai/index.js` 中配置 SecretId/SecretKey

### AI 宠物回复（可选）
支持：通义千问 / DeepSeek / 智谱 GLM / OpenAI

在云函数 `ai-reply/index.js` 中配置环境变量：
```
LLM_PROVIDER=qwen      # 或 deepseek / glm / openai
LLM_API_KEY=your_key
```

---

## ⚠️ 常见问题

### 编译报错"找不到 cloudfunctionRoot"
确保 `project.config.json` 中 `cloudfunctionRoot` 路径正确，默认为 `cloud/`

### 云函数调用失败
1. 检查云环境 ID 是否配置正确
2. 确保云函数已上传部署（右键云函数目录 → 部署）

### tabBar 图标不显示
检查 `miniprogram/images/` 目录下的 PNG 图标文件是否存在且为有效图片

---

## 📱 后续迭代

- [ ] 接入腾讯云 AI 视觉（真实诊断）
- [ ] 小红书相似案例聚合
- [ ] AI 宠物对话（LLM）
- [ ] 附近宠物医院导流
- [ ] 会员订阅系统
- [ ] 正式上架

---

## 📄 License

MIT
