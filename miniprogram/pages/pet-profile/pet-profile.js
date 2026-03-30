// pages/pet-profile/pet-profile.js
Page({
  data: {
    petId: null,
    pet: null,
    isEdit: false,
    isAddingNew: false,
    petTypeName: '',
    petAge: '',
    petTypes: [
      { id: 'cat', name: '🐱 猫咪' },
      { id: 'dog', name: '🐶 狗狗' },
      { id: 'rabbit', name: '🐰 兔子' },
      { id: 'hamster', name: '🐹 仓鼠' },
      { id: 'other', name: '🐾 其他' }
    ],
    formData: {
      name: '',
      type: 'cat',
      breed: '',
      birthday: '',
      gender: 'female',
      weight: '',
      color: '',
      sterilization: false
    }
  },

  onLoad(options) {
    if (options.action === 'add') {
      this.setData({ 
        isAddingNew: true, 
        isEdit: true,
        pet: { name: '新宠物', type: 'cat' }
      });
    } else if (options.id) {
      this.setData({ petId: options.id });
      this.loadPet(options.id);
    }
  },

  loadPet(id) {
    const pets = wx.getStorageSync('pets') || [];
    const pet = pets.find(p => p.id === id);
    if (pet) {
      // Compute pet type name
      const petType = this.data.petTypes.find(t => t.id === pet.type);
      const petTypeName = petType ? petType.name : '🐾 其他';
      // Compute pet age
      const petAge = this.calculateAge(pet.birthday);
      
      this.setData({ 
        pet,
        petTypeName,
        petAge,
        formData: {
          name: pet.name || '',
          type: pet.type || 'cat',
          breed: pet.breed || '',
          birthday: pet.birthday || '',
          gender: pet.gender || 'female',
          weight: pet.weight || '',
          color: pet.color || '',
          sterilization: pet.sterilization || false
        }
      });
    }
  },

  toggleEdit() {
    this.setData({ isEdit: !this.data.isEdit });
  },

  // 选择宠物类型
  selectType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      'formData.type': type
    });
  },

  // 选择性别
  selectGender(e) {
    const gender = e.currentTarget.dataset.gender;
    this.setData({
      'formData.gender': gender
    });
  },

  // 输入表单
  inputField(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`formData.${field}`]: e.detail.value
    });
  },

  // 选择生日
  onBirthdayChange(e) {
    this.setData({
      'formData.birthday': e.detail.value
    });
  },

  // 切换绝育
  toggleSterilization() {
    this.setData({
      'formData.sterilization': !this.data.formData.sterilization
    });
  },

  // 保存宠物
  savePet() {
    const { formData } = this.data;
    
    if (!formData.name) {
      wx.showToast({ title: '请输入宠物名字', icon: 'none' });
      return;
    }

    const pets = wx.getStorageSync('pets') || [];
    
    if (this.data.isAddingNew) {
      const newPet = {
        id: `pet${Date.now()}`,
        ...formData,
        avatar: null,
        vaccineRecords: [],
        dewormingRecords: [],
        healthRecords: []
      };
      pets.push(newPet);
      wx.setStorageSync('pets', pets);
      wx.showToast({ title: '添加成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } else {
      const idx = pets.findIndex(p => p.id === this.data.petId);
      if (idx !== -1) {
        pets[idx] = { ...pets[idx], ...formData };
        wx.setStorageSync('pets', pets);
        wx.showToast({ title: '保存成功', icon: 'success' });
        this.setData({ 
          pet: pets[idx], 
          isEdit: false 
        });
      }
    }
  },

  // 选择头像
  chooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const avatar = res.tempFilePaths[0];
        const pets = wx.getStorageSync('pets') || [];
        const idx = pets.findIndex(p => p.id === this.data.petId);
        if (idx !== -1) {
          pets[idx].avatar = avatar;
          wx.setStorageSync('pets', pets);
          this.setData({ 
            pet: pets[idx],
            [`formData.avatar`]: avatar
          });
        }
      }
    });
  },

  // 添加健康记录
  addHealthRecord() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  // 预览头像
  previewAvatar() {
    if (!this.data.pet?.avatar) return;
    wx.previewImage({
      urls: [this.data.pet.avatar]
    });
  },

  // 计算年龄
  calculateAge(birthday) {
    if (!birthday) return '未知';
    const birth = new Date(birthday);
    const now = new Date();
    const years = now.getFullYear() - birth.getFullYear();
    const months = now.getMonth() - birth.getMonth();
    if (years > 0) {
      return `${years}岁${months > 0 ? months + '月' : ''}`;
    } else {
      const totalMonths = (now.getFullYear() - birth.getFullYear()) * 12 + months;
      return `${totalMonths}月`;
    }
  }
})
