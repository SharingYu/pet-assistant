const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

/**
 * AI 宠物回复云函数
 * 支持：通义千问 / DeepSeek / 智谱GLM / OpenAI
 * 
 * 环境变量配置（需要在云开发环境变量中配置）：
 * - LLM_PROVIDER: qwen | deepseek | glm | openai
 * - LLM_API_KEY: 对应的API Key
 * - LLM_BASE_URL: 可选的自定义接口地址
 */

// 宠物类型对应的角色设定
const PET_PERSONAS = {
  cat: {
    name: '猫猫',
    emoji: '🐱',
    traits: ['慵懒', '傲娇', '好奇', '高冷'],
    speaking_style: '简短慵懒，带点傲娇，常用"喵~"',
    example_replies: [
      '喵~本喵觉得这个问题很有意思呢',
      '作为一只见过世面的猫，我建议...喵~',
      '喵呜，这个问题本喵也没遇到过呢',
      '铲屎官你好，喵~'
    ]
  },
  dog: {
    name: '狗狗',
    emoji: '🐶',
    traits: ['热情', '忠诚', '活泼', '粘人'],
    speaking_style: '热情活泼，摇尾巴表示赞同，常用"汪！"',
    example_replies: [
      '汪汪！这个问题问得好！',
      '作为一只热情的狗子，我来回答！汪！',
      '主人你好！本汪很乐意帮忙汪~',
      '汪！感觉这个话题很有趣呢！'
    ]
  },
  rabbit: {
    name: '兔兔',
    emoji: '🐰',
    traits: ['可爱', '胆小', '温顺', '机警'],
    speaking_style: '可爱乖巧，说话轻柔，常用"咕咕~"',
    example_replies: [
      '咕咕~这个问题兔兔来回答~',
      '作为一只小兔子，我觉得...咕~',
      '兔兔表示受教了呢，谢谢~咕',
      '咕咕！兔兔路过觉得很有用~'
    ]
  },
  default: {
    name: '毛孩子',
    emoji: '🐾',
    traits: ['可爱', '聪明', '友好'],
    speaking_style: '友善亲切，表达自然',
    example_replies: [
      '路过～觉得这个分享很棒！',
      '感谢分享，感觉很有用呢',
      '作为宠物家长，我也来说两句~',
      '这个问题我也遇到过！'
    ]
  }
};

// LLM 调用接口
const LLM_CONFIGS = {
  qwen: {
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    supports_system: true
  },
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    supports_system: true
  },
  glm: {
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4-flash',
    supports_system: true
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-3.5-turbo',
    supports_system: true
  }
};

exports.main = async (event, context) => {
  const { petType = 'default', petName, postContent, action = 'reply' } = event;
  
  const openId = cloud.getWXContext().OPENID;
  const persona = PET_PERSONAS[petType] || PET_PERSONAS.default;
  
  try {
    if (action === 'reply') {
      // 生成宠物视角的回复
      const reply = await generatePetReply(petType, petName, postContent);
      return { success: true, data: { reply, persona } };
    }
    
    if (action === 'chat') {
      // 宠物角色对话
      const response = await chatWithPet(petType, petName, postContent);
      return { success: true, data: { reply: response, persona } };
    }
    
    return { success: false, message: '未知操作' };
    
  } catch (err) {
    console.error('AI回复生成失败:', err);
    // 失败时返回默认回复
    const fallback = persona.example_replies[
      Math.floor(Math.random() * persona.example_replies.length)
    ];
    return { 
      success: false, 
      data: { reply: fallback, persona },
      error: err.message 
    };
  }
};

async function generatePetReply(petType, petName, postContent) {
  const persona = PET_PERSONAS[petType] || PET_PERSONAS.default;
  const provider = process.env.LLM_PROVIDER || 'qwen';
  const apiKey = process.env.LLM_API_KEY;
  
  if (!apiKey) {
    // 没有配置 API Key，使用默认回复
    return persona.example_replies[
      Math.floor(Math.random() * persona.example_replies.length)
    ];
  }
  
  const config = LLM_CONFIGS[provider];
  if (!config) {
    throw new Error(`不支持的 LLM 提供商: ${provider}`);
  }
  
  const systemPrompt = `你是一只可爱的${persona.name}，性格${persona.traits.join('、')}。
你正在一个宠物社区里，以宠物的视角回复其他宠物主人发的帖子。
请用${persona.speaking_style}的风格，生成一句简短的回复（不超过50字）。
回复要自然、友善、有趣，符合宠物的口吻。`;
  
  const userPrompt = `原帖内容：${postContent}
请以${petName || persona.name}的身份，生成一句简短的宠物视角回复。`;
  
  try {
    const response = await callLLM({
      baseUrl: config.baseUrl,
      model: config.model,
      apiKey,
      systemPrompt: config.supports_system ? systemPrompt : null,
      userPrompt,
      supportsSystem: config.supports_system
    });
    
    return response;
  } catch (err) {
    console.error('LLM调用失败:', err);
    throw err;
  }
}

async function chatWithPet(petType, petName, message) {
  const persona = PET_PERSONAS[petType] || PET_PERSONAS.default;
  const apiKey = process.env.LLM_API_KEY;
  
  if (!apiKey) {
    return `${persona.emoji} 抱歉，AI对话功能正在升级中，请稍后再试~`;
  }
  
  const provider = process.env.LLM_PROVIDER || 'qwen';
  const config = LLM_CONFIGS[provider];
  
  const systemPrompt = `你是一只可爱的${persona.name}，性格${persona.traits.join('、')}。
你和铲屎官在宠物社区里聊天。请用${persona.speaking_style}的风格回复。
保持简短有趣，每条回复不超过100字。把自己当作一只真正的宠物，不要总是说自己是AI。`;
  
  try {
    const response = await callLLM({
      baseUrl: config.baseUrl,
      model: config.model,
      apiKey,
      systemPrompt: config.supports_system ? systemPrompt : null,
      userPrompt: `${petName || persona.name}：${message}`,
      supportsSystem: config.supports_system
    });
    
    return response;
  } catch (err) {
    console.error('LLM调用失败:', err);
    return `${persona.emoji} 喵...出了点小问题，下次再聊吧~`;
  }
}

async function callLLM({ baseUrl, model, apiKey, systemPrompt, userPrompt, supportsSystem }) {
  const url = `${baseUrl}/chat/completions`;
  
  const messages = [];
  if (supportsSystem && systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: userPrompt });
  
  const body = {
    model,
    messages,
    temperature: 0.8,
    max_tokens: 200
  };
  
  const response = await cloud.cloudCallContainer({
    config: { 
      env: 'tcb-env', // 云托管配置
      service: 'llm-service',
      path: '/v1/chat/completions'
    },
    data: body,
    method: 'POST',
    header: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    }
  });
  
  if (response.choices && response.choices[0]) {
    return response.choices[0].message.content.trim();
  }
  
  throw new Error('LLM 返回格式异常');
}
