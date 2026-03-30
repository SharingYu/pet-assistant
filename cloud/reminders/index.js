const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 提醒类型配置
const REMINDER_TYPES = {
  vaccine: { icon: '💉', color: '#52C41A', name: '疫苗' },
  deworm: { icon: '💊', color: '#722ED1', name: '驱虫' },
  checkup: { icon: '🏥', color: '#1890FF', name: '体检' },
  bath: { icon: '🛁', color: '#13C2C2', name: '洗澡' },
  medicine: { icon: '💊', color: '#FAAD14', name: '用药' },
  other: { icon: '📌', color: '#F5222D', name: '其他' }
};

exports.main = async (event, context) => {
  const { action, data } = event;
  const openId = cloud.getWXContext().OPENID;
  
  try {
    switch (action) {
      case 'add': {
        const { petId, petName, type, title, date, note } = data;
        const config = REMINDER_TYPES[type] || REMINDER_TYPES.other;
        
        const reminder = {
          openId,
          petId,
          petName,
          type,
          title,
          date,
          note: note || '',
          done: false,
          icon: config.icon,
          color: config.color,
          reminderTypeName: config.name,
          createdAt: db.serverDate()
        };
        
        const result = await db.collection('reminders').add({ data: reminder });
        
        // 发送订阅消息（需用户授权）
        try {
          await sendReminderNotification(reminder);
        } catch (e) {
          console.log('订阅消息发送失败（用户未授权）:', e.message);
        }
        
        return { success: true, id: result._id };
      }
      
      case 'update': {
        const { id, ...updateData } = data;
        await db.collection('reminders').doc(id).update({ data: updateData });
        return { success: true };
      }
      
      case 'delete': {
        const { id } = data;
        await db.collection('reminders').doc(id).remove();
        return { success: true };
      }
      
      case 'markDone': {
        const { id } = data;
        await db.collection('reminders').doc(id).update({
          data: { done: true, doneAt: db.serverDate() }
        });
        return { success: true };
      }
      
      case 'list': {
        const { includeDone } = data || {};
        let query = db.collection('reminders').where({ openId });
        if (!includeDone) {
          query = query.where({ done: false });
        }
        const result = await query.orderBy('date', 'asc').get();
        return { success: true, data: result.data };
      }
      
      case 'upcoming': {
        const now = new Date();
        const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const result = await db.collection('reminders')
          .where({
            openId,
            done: false,
            date: db.command.gte(now.toISOString().split('T')[0]),
            date: db.command.lte(weekLater.toISOString().split('T')[0])
          })
          .orderBy('date', 'asc')
          .get();
        return { success: true, data: result.data };
      }
      
      default:
        return { success: false, message: '未知操作' };
    }
  } catch (err) {
    return { success: false, message: err.message };
  }
};

/**
 * 发送订阅消息提醒
 * 需要用户在小程序中授权订阅消息
 */
async function sendReminderNotification(reminder) {
  const sendResult = await cloud.openapi.subscribeMessage.send({
    touser: cloud.getWXContext().OPENID,
    page: 'pages/reminder/reminder',
    data: {
      phrase1: { value: reminder.title },
      date: { value: reminder.date },
      thing2: { value: reminder.petName }
    },
    templateId: 'REMINDER_TEMPLATE_ID' // 需要替换为实际的模板消息ID
  });
  return sendResult;
}
