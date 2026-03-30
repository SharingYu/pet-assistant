/**
 * 毛孩子健康助手 - 全局入口
 * 微信小程序 + 云开发
 */
App({
  globalData: {
    // 云开发环境ID（需要替换为你的实际云环境ID）
    cloudEnv: 'pet-assistant-xxxxxxxx', // TODO: 替换为你的云环境ID
    
    // 用户信息
    userInfo: null,
    openId: null,
    
    // 本地模拟数据（云开发未开通时使用）
    localPets: [
      {
        id: 'pet_001',
        name: '奶茶',
        type: 'cat',
        avatar: '',
        breed: '中华田园猫',
        birthday: '2022-03-15',
        gender: 'female',
        weight: 4.5,
        color: '橘色',
        sterilization: true,
        vaccineRecords: [
          { id: 'v1', type: '猫三联', date: '2026-03-15', nextDate: '2027-03-15', done: true, hospital: '宠物医院', medicine: '妙三多' },
          { id: 'v2', type: '狂犬疫苗', date: '2026-03-15', nextDate: '2027-03-15', done: true, hospital: '宠物医院', medicine: '瑞贝康' }
        ],
        dewormingRecords: [
          { id: 'd1', type: '体内驱虫', date: '2026-01-01', nextDate: '2026-07-01', done: true, medicine: '拜耳内虫逃' },
          { id: 'd2', type: '体外驱虫', date: '2026-02-15', nextDate: '2026-05-15', done: true, medicine: '福来恩' }
        ],
        healthRecords: []
      }
    ],
    
    // 模拟诊断历史
    localDiagnosisHistory: [],
    
    // 模拟提醒
    localReminders: [
      {
        id: 'r1',
        petId: 'pet_001',
        petName: '奶茶',
        type: 'vaccine',
        title: '猫三联疫苗（加强针）',
        date: '2027-03-15',
        done: false,
        icon: '💉',
        color: '#52C41A',
        reminderTypeName: '疫苗'
      },
      {
        id: 'r2',
        petId: 'pet_001',
        petName: '奶茶',
        type: 'deworm',
        title: '体内驱虫',
        date: '2026-07-01',
        done: false,
        icon: '💊',
        color: '#722ED1',
        reminderTypeName: '驱虫'
      }
    ],
    
    // 模拟社区帖子
    localPosts: [
      {
        id: 'post_001',
        author: { name: '橘子de铲屎官', petName: '橘子', petType: 'cat' },
        content: '今天带橘子去打了疫苗，回来就趴着不动了，心疼😢 有什么办法能让主子舒服一点吗？',
        images: [],
        likes: 234,
        commentCount: 45,
        isLiked: false,
        topic: '#养宠日常#',
        time: '2小时前',
        aiReply: '喵~疫苗后精神差是正常反应，铲屎官可以给主子准备安静的窝，多喂水，别打扰它休息喵~ ❤️'
      },
      {
        id: 'post_002',
        author: { name: '奶茶妈', petName: '奶茶', petType: 'cat' },
        content: '奶茶最近学会了开门...我应该高兴还是害怕？每次出门都要担心它跑出去#猫咪迷惑行为#',
        images: [],
        likes: 567,
        commentCount: 89,
        isLiked: true,
        topic: '#猫咪迷惑行为#',
        time: '4小时前',
        aiReply: '汪！喵喵喵~本汪也好奇门外有什么！铲屎官快装个儿童锁吧汪~ 🐾'
      },
      {
        id: 'post_003',
        author: { name: '大黄爸', petName: '大黄', petType: 'dog' },
        content: '分享一下我家狗皮肤病治疗经验：维克药浴 + 口服药，两周基本痊愈。关键是坚持，不要断药！',
        images: [],
        likes: 189,
        commentCount: 56,
        isLiked: false,
        topic: '#宠物健康#',
        time: '6小时前',
        aiReply: '汪汪！感谢分享！本狗子记住了这个经验汪~ 🐶'
      }
    ]
  },

  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.log('基础库版本低于 2.2.3，不支持云能力');
    } else {
      wx.cloud.init({
        env: this.globalData.cloudEnv,
        traceUser: true,
      });
      console.log('云开发初始化完成，环境:', this.globalData.cloudEnv);
    }

    // 尝试获取用户 openId
    this.getOpenId();
    
    // 从本地存储加载宠物数据
    this.loadLocalData();
  },

  // 获取 openId
  getOpenId() {
    if (this.globalData.openId) return;
    
    wx.cloud.callFunction({
      name: 'login',
      data: {},
      success: res => {
        if (res.result && res.result.openid) {
          this.globalData.openId = res.result.openid;
          console.log('获取到 openId:', this.globalData.openId);
        }
      },
      fail: err => {
        console.log('获取 openId 失败（云环境未配置或未登录）:', err);
        // 使用本地模拟数据的匿名ID
        this.globalData.openId = 'anonymous_' + Date.now();
      }
    });
  },

  // 加载本地数据
  loadLocalData() {
    try {
      const pets = wx.getStorageSync('pets');
      if (!pets || pets.length === 0) {
        // 使用模拟数据初始化
        wx.setStorageSync('pets', this.globalData.localPets);
      }
      
      const reminders = wx.getStorageSync('reminders');
      if (!reminders || reminders.length === 0) {
        wx.setStorageSync('reminders', this.globalData.localReminders);
      }
      
      const posts = wx.getStorageSync('posts');
      if (!posts || posts.length === 0) {
        wx.setStorageSync('posts', this.globalData.localPosts);
      }
    } catch (e) {
      console.error('加载本地数据失败:', e);
    }
  },

  // 云函数调用封装
  callCloud(name, data = {}) {
    return new Promise((resolve, reject) => {
      if (!wx.cloud) {
        reject(new Error('云能力不可用'));
        return;
      }
      
      wx.cloud.callFunction({
        name,
        data,
        success: res => {
          if (res.result && res.result.success) {
            resolve(res.result);
          } else {
            reject(new Error(res.result?.message || '调用失败'));
          }
        },
        fail: err => {
          console.error(`云函数 ${name} 调用失败:`, err);
          reject(err);
        }
      });
    });
  },

  // 显示加载中
  showLoading(title = '加载中...') {
    wx.showLoading({ title, mask: true });
  },

  // 隐藏加载中
  hideLoading() {
    wx.hideLoading();
  },

  // Toast 提示
  showToast(title, icon = 'none') {
    wx.showToast({ title, icon, duration: 2000 });
  },

  // 确认对话框
  showConfirm(title, content) {
    return new Promise((resolve) => {
      wx.showModal({
        title,
        content,
        success: res => resolve(res.confirm)
      });
    });
  }
});
