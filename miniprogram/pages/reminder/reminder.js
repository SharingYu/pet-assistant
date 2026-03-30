// pages/reminder/reminder.js
Page({
  data: {
    reminders: [],
    pets: [],
    activeReminders: [],
    expiredReminders: [],
    showAddModal: false,
    reminderTypes: [
      { id: 'vaccine', name: '💉 疫苗', color: '#52C41A' },
      { id: 'deworm', name: '💊 驱虫', color: '#722ED1' },
      { id: 'checkup', name: '🏥 体检', color: '#1890FF' },
      { id: 'bath', name: '🛁 洗澡', color: '#13C2C2' },
      { id: 'medicine', name: '💊 用药', color: '#FAAD14' },
      { id: 'other', name: '📌 其他', color: '#F5222D' }
    ],
    newReminder: {
      petId: '',
      type: 'vaccine',
      title: '',
      date: '',
      note: ''
    }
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
    
    // 如果没有提醒数据，初始化示例
    if (reminders.length === 0 && pets.length > 0) {
      const defaultReminders = pets.map((pet, idx) => [
        {
          id: `r${idx}-1`,
          petId: pet.id,
          petName: pet.name,
          type: 'vaccine',
          title: '猫三联疫苗（加强针）',
          date: '2026-04-15',
          done: false,
          color: '#52C41A',
          icon: '💉',
          tagText: '即将到期',
          tagClass: 'tag-yellow'
        },
        {
          id: `r${idx}-2`,
          petId: pet.id,
          petName: pet.name,
          type: 'deworm',
          title: '体内驱虫',
          date: '2026-04-01',
          done: false,
          color: '#722ED1',
          icon: '💊',
          tagText: '待处理',
          tagClass: 'tag-orange'
        }
      ]).flat();
      
      wx.setStorageSync('reminders', defaultReminders);
      this.setData({ reminders: defaultReminders, pets });
    } else {
      // 分类
      const now = new Date();
      const active = reminders.filter(r => !r.done && new Date(r.date) >= now).sort((a, b) => new Date(a.date) - new Date(b.date));
      const expired = reminders.filter(r => r.done || new Date(r.date) < now);
      
      this.setData({ 
        reminders, 
        pets,
        activeReminders: active,
        expiredReminders: expired
      });
    }
  },

  showAddReminder() {
    if (this.data.pets.length === 0) {
      wx.showModal({
        title: '提示',
        content: '请先添加宠物',
        confirmText: '去添加',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/pet-profile/pet-profile?action=add' });
          }
        }
      });
      return;
    }

    this.setData({ 
      showAddModal: true,
      newReminder: {
        petId: this.data.pets[0]?.id || '',
        type: 'vaccine',
        title: '',
        date: '',
        note: ''
      }
    });
  },

  closeModal() {
    this.setData({ showAddModal: false });
  },

  selectPet(e) {
    const petId = e.currentTarget.dataset.id;
    this.setData({
      'newReminder.petId': petId
    });
  },

  selectType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      'newReminder.type': type
    });
  },

  inputTitle(e) {
    this.setData({
      'newReminder.title': e.detail.value
    });
  },

  inputDate(e) {
    this.setData({
      'newReminder.date': e.detail.value
    });
  },

  saveReminder() {
    const { petId, type, title, date } = this.data.newReminder;
    
    if (!petId || !title || !date) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }

    const pet = this.data.pets.find(p => p.id === petId);
    const reminderType = this.data.reminderTypes.find(r => r.id === type);
    
    const reminder = {
      id: `r${Date.now()}`,
      petId,
      petName: pet?.name || '',
      type,
      title,
      date,
      done: false,
      color: reminderType?.color || '#FF9500',
      icon: reminderType?.name?.split(' ')[0] || '📌',
      tagText: '待处理',
      tagClass: 'tag-orange'
    };

    const reminders = [reminder, ...this.data.reminders];
    wx.setStorageSync('reminders', reminders);
    
    this.loadData();
    this.closeModal();
    
    wx.showToast({ title: '提醒已添加', icon: 'success' });
  },

  markDone(e) {
    const id = e.currentTarget.dataset.id;
    const reminders = this.data.reminders.map(r => {
      if (r.id === id) {
        return { ...r, done: true, tagText: '已完成', tagClass: 'tag-green' };
      }
      return r;
    });
    
    wx.setStorageSync('reminders', reminders);
    this.loadData();
    
    wx.showToast({ title: '已完成 ✅', icon: 'success' });
  },

  deleteReminder(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除提醒',
      content: '确定要删除这条提醒吗？',
      success: (res) => {
        if (res.confirm) {
          const reminders = this.data.reminders.filter(r => r.id !== id);
          wx.setStorageSync('reminders', reminders);
          this.loadData();
        }
      }
    });
  }
})
