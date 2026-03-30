const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 添加宠物
exports.main = async (event, context) => {
  const { action, data } = event;
  
  try {
    switch (action) {
      case 'add': {
        const result = await db.collection('pets').add({
          data: {
            ...data,
            createdAt: db.serverDate(),
            updatedAt: db.serverDate()
          }
        });
        return { success: true, id: result._id };
      }
      
      case 'update': {
        const { id, ...updateData } = data;
        await db.collection('pets').doc(id).update({
          data: {
            ...updateData,
            updatedAt: db.serverDate()
          }
        });
        return { success: true };
      }
      
      case 'delete': {
        const { id } = data;
        await db.collection('pets').doc(id).remove();
        return { success: true };
      }
      
      case 'get': {
        const { id } = data;
        const pet = await db.collection('pets').doc(id).get();
        return { success: true, data: pet.data };
      }
      
      case 'list': {
        const { openId } = data;
        const pets = await db.collection('pets')
          .where({ openId })
          .get();
        return { success: true, data: pets.data };
      }
      
      case 'addRecord': {
        const { petId, recordType, record } = data;
        const pet = await db.collection('pets').doc(petId).get();
        const records = pet.data[recordType] || [];
        records.push({
          ...record,
          id: Date.now().toString(),
          createdAt: new Date().toISOString().split('T')[0]
        });
        await db.collection('pets').doc(petId).update({
          data: { [recordType]: records }
        });
        return { success: true };
      }
      
      default:
        return { success: false, message: '未知操作' };
    }
  } catch (err) {
    return { success: false, message: err.message };
  }
};
