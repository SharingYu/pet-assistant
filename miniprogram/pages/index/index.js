// pages/index/index.js
const app = getApp();

Page({
  data: {
    pets: [],
    upcomingReminders: [],
    quickActions: [
      { id: 'diagnosis', name: 'AI看图诊断', icon: '🔬', color: '#FF9500', path: '/pages/diagnosis/diagnosis' },
      { id: 'record', name: '健康记录', icon: '📋', color: '#52C41A', path: '/pages/pet-profile/pet-profile' },
      { id: 'community', name: '宠友圈', icon: '🌟', color: '#722ED1', path: '/pages/community/community' },
      { id: 'reminder', name: '提醒管理', icon: '⏰', color: '#13C2C2', path: '/pages/reminder/reminder' },
    ]
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const pets = wx.getStorageSync('pets') || [];
    const reminders = wx.getStorageSync('reminders') || [];
    
    // 获取即将到来的提醒（未来7天内）
    const now = new Date();
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const upcoming = reminders.filter(r => {
      const date = new Date(r.date);
      return date >= now && date <= weekLater && !r.done;
    }).slice(0, 3);

    this.setData({ 
      pets,
      upcomingReminders: upcoming
    });
  },

  // 选择宠物
  selectPet(e) {
    const petId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/pet-profile/pet-profile?id=${petId}`
    });
  },

  // 添加新宠物
  addPet() {
    wx.navigateTo({
      url: '/pages/pet-profile/pet-profile?action=add'
    });
  },

  // 快捷操作
  onQuickAction(e) {
    const path = e.currentTarget.dataset.path;
    wx.navigateTo({ url: path });
  },

  // 健康状态计算
  getHealthStatus(pet) {
    const now = new Date();
    let status = 'good';
    
    // 检查疫苗是否过期
    const vaccineExpired = pet.vaccineRecords?.some(v => {
      return v.nextDate && new Date(v.nextDate) < now;
    });
    
    if (vaccineExpired) status = 'warning';
    
    return status;
  }
})
