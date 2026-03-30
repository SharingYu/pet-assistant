App({
  globalData: {
    userInfo: null,
    pets: [],
    reminderList: [],
    // 模拟宠物数据
    mockPets: [
      {
        id: '1',
        name: '奶茶',
        avatar: '/images/default-pet.png',
        breed: '中华田园猫',
        birthday: '2022-03-15',
        gender: 'female',
        weight: 4.5,
        color: '橘色',
        sterilization: true,
        vaccineRecords: [
          { date: '2023-03-15', type: '猫三联', hospital: '宠物医院', nextDate: '2024-03-15', done: true },
          { date: '2024-03-15', type: '猫三联', hospital: '宠物医院', nextDate: '2025-03-15', done: true }
        ],
        dewormingRecords: [
          { date: '2024-01-01', type: '体内驱虫', medicine: '拜耳', nextDate: '2024-07-01', done: true }
        ],
        healthRecords: []
      }
    ]
  },

  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'pet-assistant-xxxx', // 替换为你的云环境ID
        traceUser: true,
      });
    }

    // 从本地存储加载宠物数据
    const pets = wx.getStorageSync('pets') || [];
    if (pets.length === 0) {
      wx.setStorageSync('pets', this.globalData.mockPets);
    }
  }
})
