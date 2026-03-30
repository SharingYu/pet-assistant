const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 话题标签
const TOPICS = [
  { id: 'daily', name: '#晒宠#', desc: '分享日常' },
  { id: 'health', name: '#宠物健康#', desc: '健康讨论' },
  { id: 'skin', name: '#皮肤病#', desc: '皮肤问题' },
  { id: 'digest', name: '#消化问题#', desc: '肠胃讨论' },
  { id: 'behavior', name: '#行为问题#', desc: '行为训练' },
  { id: 'food', name: '#宠物饮食#', desc: '吃什么好' },
  { id: 'match', name: '#宠物相亲#', desc: '配种社交' }
];

exports.main = async (event, context) => {
  const { action, data } = event;
  const openId = cloud.getWXContext().OPENID;
  
  try {
    switch (action) {
      case 'post': {
        const { petId, petName, petType, content, images, topic } = data;
        
        // 获取宠物头像
        let petAvatar = null;
        if (petId) {
          const pet = await db.collection('pets').doc(petId).get();
          petAvatar = pet.data?.avatar || null;
        }
        
        const post = {
          openId,
          petId,
          petName,
          petType,
          petAvatar,
          content,
          images: images || [],
          topic: topic || '',
          likes: 0,
          commentCount: 0,
          aiReply: null,
          aiReplyEnabled: true,
          createdAt: db.serverDate()
        };
        
        const result = await db.collection('posts').add({ data: post });
        
        // 生成 AI 宠物回复
        if (post.aiReplyEnabled) {
          const aiReply = await generateAIPetReply(petName, petType, content);
          await db.collection('posts').doc(result._id).update({
            data: { aiReply }
          });
        }
        
        return { success: true, id: result._id };
      }
      
      case 'like': {
        const { postId } = data;
        const post = await db.collection('posts').doc(postId).get();
        
        // 检查是否已点赞
        const liked = await db.collection('likes').where({
          openId,
          postId
        }).get();
        
        if (liked.data.length > 0) {
          // 取消点赞
          await db.collection('likes').doc(liked.data[0]._id).remove();
          await db.collection('posts').doc(postId).update({
            data: { likes: db.command.inc(-1) }
          });
          return { success: true, liked: false };
        } else {
          // 添加点赞
          await db.collection('likes').add({
            data: { openId, postId, createdAt: db.serverDate() }
          });
          await db.collection('posts').doc(postId).update({
            data: { likes: db.command.inc(1) }
          });
          return { success: true, liked: true };
        }
      }
      
      case 'comment': {
        const { postId, content, petName } = data;
        const comment = {
          openId,
          postId,
          petName: petName || '匿名',
          content,
          createdAt: db.serverDate()
        };
        const result = await db.collection('comments').add({ data: comment });
        await db.collection('posts').doc(postId).update({
          data: { commentCount: db.command.inc(1) }
        });
        return { success: true, id: result._id };
      }
      
      case 'feed': {
        const { tab = 'hot', pageSize = 20, lastId } = data || {};
        let query = db.collection('posts');
        
        if (tab === 'hot') {
          query = query.orderBy('likes', 'desc').orderBy('createdAt', 'desc');
        } else if (tab === 'new') {
          query = query.orderBy('createdAt', 'desc');
        } else if (tab === 'follow') {
          // 关注 tab 需要先获取关注列表，这里简化处理
          query = query.orderBy('createdAt', 'desc');
        }
        
        if (lastId) {
          query = query.where({ _id: db.command.lt(lastId) });
        }
        
        const result = await query.limit(pageSize).get();
        return { success: true, data: result.data };
      }
      
      case 'getTopics': {
        return { success: true, data: TOPICS };
      }
      
      default:
        return { success: false, message: '未知操作' };
    }
  } catch (err) {
    return { success: false, message: err.message };
  }
};

/**
 * 生成 AI 宠物回复
 * 使用宠物视角回复其他宠物的帖子
 */
async function generateAIPetReply(petName, petType, content) {
  const replies = {
    cat: [
      `喵~ ${petName}路过来看看 👀`,
      `喵呜～这个话题本喵也感兴趣呢 🐱`,
      `作为一只猫，我觉得...喵喵喵~ 🐾`,
      `${petName}路过表示很有共鸣！✨`,
      `喵~ 感谢分享，本喵记住了 📝`
    ],
    dog: [
      `汪汪！${petName}觉得这个很棒！🐕`,
      `作为一只狗子，我也要说两句！汪~ 🐶`,
      `${petName}路过，爪动支持！🐾`,
      `汪汪汪～好有意思汪！✨`,
      `本狗子觉得这个分享很有价值！👍`
    ],
    default: [
      `路过～觉得这个分享很棒！🌟`,
      `${petName}路过留爪印～ 🐾`,
      `感谢分享！✨`,
      `感觉很有用，收藏了！ 📌`,
      `${petName}表示受教了！ 👍`
    ]
  };
  
  const pool = replies[petType] || replies.default;
  return pool[Math.floor(Math.random() * pool.length)];
}
