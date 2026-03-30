// pages/community/community.js
Page({
  data: {
    activeTab: 'hot',
    tabs: [
      { id: 'hot', name: '🔥 热门' },
      { id: 'follow', name: '❤️ 关注' },
      { id: 'nearby', name: '📍 附近' }
    ],
    posts: [],
    mockPosts: [
      {
        id: 1,
        author: { name: '橘子de铲屎官', avatar: null, petName: '橘子', petType: 'cat', petName0: '橘' },
        content: '今天带橘子去打了疫苗，回来就趴着不动了，心疼😢',
        images: [],
        likes: 234,
        comments: 45,
        isLiked: false,
        topic: '#养宠日常#',
        time: '2小时前',
        from: '社区',
        aiReply: '喵~疫苗后精神差是正常反应，铲屎官可以给主子准备安静的窝，多喂水，别打扰它休息喵~ ❤️'
      },
      {
        id: 2,
        author: { name: '奶茶妈', avatar: null, petName: '奶茶', petType: 'cat', petName0: '奶' },
        content: '奶茶最近学会了开门...我应该高兴还是害怕？#猫咪迷惑行为#',
        images: [],
        likes: 567,
        comments: 89,
        isLiked: true,
        topic: '#猫咪迷惑行为#',
        time: '4小时前',
        from: '社区',
        aiReply: '汪！喵喵喵~本汪也好奇门外有什么！铲屎官快装个儿童锁吧汪~ 🐾'
      },
      {
        id: 3,
        author: { name: '大黄爸', avatar: null, petName: '大黄', petType: 'dog', petName0: '大' },
        content: '大黄皮肤病终于好了！分享一下治疗经验...',
        images: [],
        likes: 189,
        comments: 56,
        isLiked: false,
        topic: '#宠物健康#',
        time: '6小时前',
        from: '社区',
        aiReply: '汪汪！感谢分享！本狗子记住了这个经验汪~ 🐶'
      }
    ],
    pets: [],
    showPetPicker: false,
    selectedPet: null,
    newPostContent: ''
  },

  onLoad() {
    this.loadData();
  },

  loadData() {
    const pets = wx.getStorageSync('pets') || [];
    const posts = this.data.mockPosts;
    this.setData({ pets, posts: posts.length > 0 ? posts : [] });
  },

  onShow() {
    this.loadData();
  },

  switchTab(e) {
    const tabId = e.currentTarget.dataset.id;
    this.setData({ activeTab: tabId });
  },

  likePost(e) {
    const postId = e.currentTarget.dataset.id;
    const posts = this.data.posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    });
    this.setData({ posts });
  },

  commentPost(e) {
    const postId = e.currentTarget.dataset.id;
    wx.showToast({ title: '评论功能开发中', icon: 'none' });
  },

  sharePost(e) {
    wx.showShareMenu({ withShareTicket: true });
  },

  showNewPost() {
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
      showPetPicker: true,
      selectedPet: this.data.pets[0]
    });
  },

  selectPetForPost(e) {
    const petId = e.currentTarget.dataset.id;
    const pet = this.data.pets.find(p => p.id === petId);
    this.setData({ selectedPet: pet, showPetPicker: false });
    
    wx.navigateTo({ url: '/pages/community/new-post' });
  },

  onTabChange(e) {
    const index = e.detail.index;
    const tabId = this.data.tabs[index].id;
    this.setData({ activeTab: tabId });
  },

  goToPetProfile(e) {
    const petId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/pet-profile/pet-profile?id=${petId}` });
  }
})
