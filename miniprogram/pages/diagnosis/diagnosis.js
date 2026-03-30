// pages/diagnosis/diagnosis.js
const app = getApp();

Page({
  data: {
    // 诊断类型选项
    diagnosisTypes: [
      { id: 'skin', name: '皮肤问题', icon: '🔴', desc: '脱毛/红斑/瘙痒' },
      { id: 'eye', name: '眼睛异常', icon: '👁️', desc: '红肿/分泌物/眯眼' },
      { id: 'stool', name: '排泄物异常', icon: '💩', desc: '形状/颜色/带血' },
      { id: 'behavior', name: '行为异常', icon: '🌀', desc: '跛行/呕吐/精神差' },
      { id: 'mouth', name: '口腔问题', icon: '🦷', desc: '口臭/牙龈红肿' },
      { id: 'ear', name: '耳部问题', icon: '👂', desc: '耳道红肿/分泌物' },
    ],
    selectedType: null,
    selectedTypeName: '',
    selectedTypeIcon: '',
    uploadedImage: null,
    analyzing: false,
    diagnosisResult: null,
    similarCases: [],
    noResult: false,
  },

  onLoad() {
    // 默认显示选择类型
  },

  // 选择诊断类型
  selectType(e) {
    const typeId = e.currentTarget.dataset.id;
    const typeInfo = this.data.diagnosisTypes.find(t => t.id === typeId);
    this.setData({ 
      selectedType: typeId,
      selectedTypeName: typeInfo ? typeInfo.name : '',
      selectedTypeIcon: typeInfo ? typeInfo.icon : '',
      uploadedImage: null,
      diagnosisResult: null,
      noResult: false
    });
  },

  // 选择图片类型后，上传图片
  chooseImage() {
    if (!this.data.selectedType) {
      wx.showToast({ title: '请先选择诊断类型', icon: 'none' });
      return;
    }

    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        this.setData({ 
          uploadedImage: tempFilePath,
          analyzing: true,
          diagnosisResult: null,
          noResult: false
        });
        
        // 模拟AI分析（实际项目中这里调用云函数/AI接口）
        setTimeout(() => {
          this.mockAIAnalysis(tempFilePath);
        }, 2000);
      }
    });
  },

  // 重新上传
  reUpload() {
    this.setData({
      uploadedImage: null,
      diagnosisResult: null,
      analyzing: false,
      noResult: false
    });
    this.chooseImage();
  },

  // 模拟AI分析结果
  mockAIAnalysis(imagePath) {
    const typeId = this.data.selectedType;
    
    // 根据不同类型返回不同的模拟结果
    const results = {
      skin: {
        tags: ['轻度皮肤红斑', '轻微脱毛'],
        possibleCauses: ['真菌感染（猫癣初期）', '过敏性皮炎', '轻微外伤'],
        severity: 'warning',
        suggestion: '建议保持患处清洁干燥，观察3-5天。如范围扩大或出现瘙痒加剧，请就医检查。',
        aiAdvice: '可先使用宠物专用碘伏轻轻擦拭患处，避免宠物舔舐。如有脱毛斑块，可考虑是否为猫癣。',
        similarCount: 128
      },
      eye: {
        tags: ['轻度眼部红肿', '少量分泌物'],
        possibleCauses: ['轻微结膜炎', '过敏反应', '异物刺激'],
        severity: 'warning',
        suggestion: '可用温水轻轻擦拭眼部周围，观察24-48小时。如持续或出现脓性分泌物，请立即就医。',
        aiAdvice: '注意观察是否单眼或双眼红肿，单眼可能为外伤或异物，双眼多为感染或过敏。',
        similarCount: 89
      },
      stool: {
        tags: ['软便', '颜色偏深'],
        possibleCauses: ['消化不良', '饮食改变', '轻度肠炎', '寄生虫感染'],
        severity: 'normal',
        suggestion: '建议近期喂食清淡易消化食物（如煮熟鸡胸肉+米饭），观察排便情况。如持续软便超过3天，建议做粪便检查。',
        aiAdvice: '记录排便频率和饮食变化，排查是否近期换了新粮或吃了不常吃的食物。',
        similarCount: 256
      },
      behavior: {
        tags: ['精神稍差', '活动量减少'],
        possibleCauses: ['季节性倦怠', '轻微不适', '老年犬猫正常老化'],
        severity: 'normal',
        suggestion: '建议持续观察食欲和饮水量，如超过24小时不进食或出现呕吐、腹泻等症状，请就医。',
        aiAdvice: '注意测量体温，犬猫正常体温38-39.2℃。如有发热迹象（耳朵/脚垫发烫）应警惕。',
        similarCount: 67
      },
      mouth: {
        tags: ['轻度牙结石', '轻微牙龈红'],
        possibleCauses: ['早期牙周病', '牙菌斑堆积', '口腔卫生不良'],
        severity: 'normal',
        suggestion: '建议开始使用宠物牙刷/漱口水，定期清洁牙齿。牙龈红肿可能需要洗牙处理。',
        aiAdvice: '宠物口腔问题不可忽视，严重会影响心脏、肾脏等器官健康。日常护理很重要。',
        similarCount: 145
      },
      ear: {
        tags: ['耳垢稍多', '轻微异味'],
        possibleCauses: ['一般性耳垢堆积', '轻度耳道炎', '寄生虫（耳螨）'],
        severity: 'normal',
        suggestion: '可用宠物专用耳部清洁液清理，观察是否改善。如出现摇头、抓耳或分泌物增多，请就医做显微镜检查。',
        aiAdvice: '不要用棉签深插耳道，会把污垢推得更深。清洁时只清理耳廓和外耳道口即可。',
        similarCount: 93
      }
    };

    const result = results[typeId] || results.skin;
    
    // 生成相似案例
    const cases = this.getMockSimilarCases(typeId);

    this.setData({
      analyzing: false,
      diagnosisResult: {
        ...result,
        image: imagePath,
        typeName: this.data.diagnosisTypes.find(t => t.id === typeId)?.name || '皮肤问题'
      },
      similarCases: cases
    });
  },

  // 获取模拟相似案例
  getMockSimilarCases(typeId) {
    const casesMap = {
      skin: [
        { 
          id: 1,
          author: '铲屎官小李',
          petName: '橘子',
          petType: '猫',
          content: '我家猫最近掉毛严重，皮肤发红，试了碘伏和皮特芬效果一般...后来发现是猫粮过敏，换了低敏粮好了！',
          likes: 234,
          comments: 45,
          from: '小红书',
          tag: '已解决'
        },
        { 
          id: 2,
          author: '宠物家长阿华',
          petName: '豆豆',
          petType: '狗',
          content: '分享一下我家狗皮肤病治疗过程，用了维克药浴配合口服药，两周基本痊愈。关键是要坚持！',
          likes: 189,
          comments: 67,
          from: '小红书',
          tag: '经验分享'
        }
      ],
      eye: [
        { 
          id: 3,
          author: '喵星人日记',
          petName: '咪咪',
          petType: '猫',
          content: '猫咪眼睛发红流泪以为是上火，检查发现是衣原体感染，吃了多西环素一周好了。',
          likes: 156,
          comments: 38,
          from: '小红书',
          tag: '已解决'
        }
      ],
      stool: [
        { 
          id: 4,
          author: '养宠日记本',
          petName: '年糕',
          petType: '猫',
          content: '换粮导致的软便，拉了3天，精神很好所以没去医院，喂了益生菌调整好了。建议大家换粮要循序渐进！',
          likes: 312,
          comments: 89,
          from: '小红书',
          tag: '经验分享'
        },
        { 
          id: 5,
          author: '新手铲屎官',
          petName: '小白',
          petType: '狗',
          content: '狗狗拉血便吓死我了，结果是吃了鸡骨头划伤肠道...以后再也不乱喂了！',
          likes: 456,
          comments: 120,
          from: '小红书',
          tag: '教训'
        }
      ],
      behavior: [
        { 
          id: 6,
          author: '毛孩子家长',
          petName: '大黄',
          petType: '狗',
          content: '老年犬突然不爱动了，以为是天气热，检查发现是心脏问题...提醒大家定期体检很重要！',
          likes: 278,
          comments: 56,
          from: '小红书',
          tag: '提醒'
        }
      ],
      mouth: [
        { 
          id: 7,
          author: '口腔健康宠物',
          petName: '团子',
          petType: '猫',
          content: '猫咪牙结石导致牙龈发炎，洗牙后配合口腔凝胶，现在吃嘛嘛香！',
          likes: 198,
          comments: 42,
          from: '小红书',
          tag: '已解决'
        }
      ],
      ear: [
        { 
          id: 8,
          author: '养猫日记',
          petName: '布丁',
          petType: '猫',
          content: '猫咪老是挠耳朵，甩头，检查发现是耳螨，用了大宠爱配合耳漂，一周见效！',
          likes: 267,
          comments: 73,
          from: '小红书',
          tag: '已解决'
        }
      ]
    };

    return casesMap[typeId] || casesMap.skin;
  },

  // 查看完整案例
  viewCase(e) {
    const caseId = e.currentTarget.dataset.id;
    wx.showToast({ title: '即将跳转到原帖', icon: 'none' });
    // 实际项目中这里会调用小红书/社区原帖链接
  },

  // 保存诊断结果
  saveResult() {
    if (!this.data.diagnosisResult) return;
    
    const result = this.data.diagnosisResult;
    const history = wx.getStorageSync('diagnosisHistory') || [];
    
    history.unshift({
      ...result,
      date: new Date().toLocaleDateString('zh-CN'),
      id: Date.now()
    });

    wx.setStorageSync('diagnosisHistory', history.slice(0, 50)); // 保存最近50条
    
    wx.showToast({ 
      title: '已保存到诊断历史', 
      icon: 'success' 
    });
  },

  // 查看历史
  viewHistory() {
    wx.navigateTo({
      url: '/pages/diagnosis/history'
    });
  }
})
