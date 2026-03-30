const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

/**
 * AI 看图诊断云函数
 * 支持：皮肤/眼睛/排泄物/行为/口腔/耳部 6种类型
 * 
 * 实际项目中需要：
 * 1. 开通腾讯云 AI 视觉能力 (https://console.cloud.tencent.com/tiia)
 * 2. 配置 SecretId/SecretKey
 * 3. 替换 mockAnalyze 为真实 AI 调用
 */

// 诊断知识库（症状 -> 可能原因 -> 建议）
const DIAGNOSIS_KB = {
  skin: {
    tags: ['皮肤红斑', '脱毛', '瘙痒', '皮屑'],
    causes: ['真菌感染（猫癣）', '过敏性皮炎', '湿疹', '体外寄生虫'],
    advice: '保持患处清洁干燥，避免宠物舔舐。可使用宠物专用碘伏擦拭。如范围扩大或脱毛加剧，请就医做真菌培养检查。',
    severity: { level: 'warning', label: '建议就医' }
  },
  eye: {
    tags: ['眼部红肿', '分泌物', '眯眼', '浑浊'],
    causes: ['结膜炎', '角膜炎', '过敏反应', '外伤'],
    advice: '用温水轻轻擦拭眼部，观察24-48小时。如出现脓性分泌物、眼睛浑浊或眯眼加剧，请立即就医。',
    severity: { level: 'warning', label: '建议就医' }
  },
  stool: {
    tags: ['软便', '稀便', '血便', '颜色异常'],
    causes: ['消化不良', '肠炎', '寄生虫感染', '食物过敏'],
    advice: '近期喂食清淡易消化食物（煮熟鸡胸肉+米饭），补充益生菌。如持续软便超过3天或出现血便，请做粪便检查。',
    severity: { level: 'normal', label: '居家观察' }
  },
  behavior: {
    tags: ['精神差', '嗜睡', '食欲下降', '跛行'],
    causes: ['季节性倦怠', '轻微不适', '关节问题', '老年宠物正常老化'],
    advice: '持续观察食欲和饮水量，测量体温（犬猫正常38-39.2℃）。如超过24小时不进食或出现呕吐、腹泻，请就医。',
    severity: { level: 'normal', label: '居家观察' }
  },
  mouth: {
    tags: ['口臭', '牙龈红肿', '牙结石', '口腔溃疡'],
    causes: ['牙周病', '牙菌斑', '口腔感染', '肾病的口腔表现'],
    advice: '开始使用宠物牙刷/漱口水日常清洁。牙龈红肿可能需要麻醉下洗牙处理。口腔问题严重时会影响心脏和肾脏。',
    severity: { level: 'normal', label: '居家观察' }
  },
  ear: {
    tags: ['耳道红肿', '分泌物', '异味', '甩头'],
    causes: ['耳螨感染', '细菌性耳炎', '真菌感染', '过敏性耳炎'],
    advice: '使用宠物专用耳部清洁液清理外耳道，不要用棉签深插。如分泌物持续或宠物剧烈甩头，请就医做显微镜检查。',
    severity: { level: 'normal', label: '居家观察' }
  }
};

/**
 * 模拟 AI 图像分析（实际项目中替换为腾讯云 AI 视觉调用）
 * 腾讯云 TIAP: https://console.cloud.tencent.com/tiia
 */
async function mockAnalyze(imageBuffer, type) {
  // 模拟 AI 处理延迟
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const kb = DIAGNOSIS_KB[type] || DIAGNOSIS_KB.skin;
  
  // 随机选择 1-2 个症状标签
  const tagCount = Math.random() > 0.5 ? 2 : 1;
  const shuffled = [...kb.tags].sort(() => Math.random() - 0.5);
  const selectedTags = shuffled.slice(0, tagCount);
  
  // 随机选择 1-2 个可能原因
  const causeCount = Math.random() > 0.5 ? 2 : 1;
  const shuffledCauses = [...kb.causes].sort(() => Math.random() - 0.5);
  const selectedCauses = shuffledCauses.slice(0, causeCount);
  
  // 随机严重程度（主要是 normal 和 warning）
  const severityRoll = Math.random();
  let severity;
  if (severityRoll > 0.9) {
    severity = { level: 'danger', label: '立即就医' };
  } else if (severityRoll > 0.5) {
    severity = { level: 'warning', label: '建议就医' };
  } else {
    severity = { level: 'normal', label: '居家观察' };
  }
  
  return {
    tags: selectedTags,
    possibleCauses: selectedCauses,
    severity,
    suggestion: kb.advice,
    aiAdvice: kb.advice,
    typeName: type
  };
}

/**
 * 真实腾讯云 AI 视觉调用（预留接口）
 * 需要开通：图像分析服务 -> 宠物识别 + 物体识别
 */
async function callTencentAI(imageBuffer, type) {
  /*
  const TCI = require('tencentcloud-sdk-nodejs');
  const TIAPClient = TCI.tiia.v20190429.Client;
  
  const client = new TIAPClient({
    credential: { secretId: process.env.TENCENT_SECRET_ID, secretKey: process.env.TENCENT_SECRET_KEY },
    region: 'ap-guangzhou'
  });
  
  const result = await client.DetectPetAnimal({ ImageBuffer: imageBuffer });
  // 处理返回结果，映射到我们的诊断格式
  return mapTCIResultToDiagnosis(result);
  */
  throw new Error('请先开通腾讯云 TIAP 服务并配置 SecretId/SecretKey');
}

exports.main = async (event, context) => {
  const { type, imagePath } = event;
  
  if (!type || !DIAGNOSIS_KB[type]) {
    return { success: false, message: '无效的诊断类型' };
  }
  
  try {
    // 下载图片到云端
    let imageBuffer = null;
    if (imagePath) {
      const res = await cloud.downloadFile({ fileID: imagePath });
      imageBuffer = res.fileContent;
    }
    
    // 调用 AI 分析（先用 mock，真实调用替换这里）
    let result;
    if (imageBuffer) {
      // 实际项目：result = await callTencentAI(imageBuffer, type);
      result = await mockAnalyze(imageBuffer, type);
    } else {
      result = await mockAnalyze(null, type);
    }
    
    // 保存诊断历史
    const openId = cloud.getWXContext().OPENID;
    if (openId) {
      await db.collection('diagnosis_history').add({
        data: {
          openId,
          type,
          result,
          createdAt: db.serverDate()
        }
      });
    }
    
    return { success: true, data: result };
    
  } catch (err) {
    console.error('AI诊断失败:', err);
    return { success: false, message: err.message };
  }
};
