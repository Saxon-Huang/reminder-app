const cron = require('node-cron');
const { spawn } = require('child_process');
const path = require('path');
const db = require('./db');

// 存储所有调度任务
const scheduledTasks = new Map();

/**
 * 显示提醒弹窗
 */
function showReminder(reminder) {
  console.log(`\n⏰ 提醒触发: ${reminder.title}`);
  console.log(`   描述: ${reminder.description || '无'}`);
  console.log(`   时间: ${new Date().toLocaleString('zh-CN')}\n`);
  
  // 检测是否在WSL环境
  const fs = require('fs');
  let isWSL = false;
  try {
    if (process.platform === 'linux' && fs.existsSync('/proc/version')) {
      const version = fs.readFileSync('/proc/version', 'utf8').toLowerCase();
      isWSL = version.includes('microsoft') || version.includes('wsl');
    }
  } catch (e) {
    // 忽略错误
  }
  
  const electronPath = path.join(__dirname, '../popup/main.js');
  const reminderJson = JSON.stringify(reminder);
  
  if (isWSL) {
    // WSL环境：使用cmd.exe在Windows端启动Electron
    // 将Linux路径转换为Windows路径
    const windowsPath = electronPath.replace(/^\/mnt\/([a-z])\//, (match, drive) => {
      return `${drive.toUpperCase()}:\\`.replace(/\//g, '\\');
    });
    
    // 使用cmd.exe执行Windows命令
    const cmd = `cd /d "${windowsPath.replace(/\\[^\\]+$/, '')}" && node popup\\main.js "${reminderJson.replace(/"/g, '\\"')}"`;
    const child = spawn('cmd.exe', ['/c', cmd], {
      detached: true,
      stdio: 'ignore',
      shell: false
    });
    child.unref();
  } else {
    // Windows环境：直接启动Electron
    const child = spawn('node', [electronPath, reminderJson], {
      detached: true,
      stdio: 'ignore'
    });
    child.unref();
  }
}

/**
 * 解析"单次提醒"并创建定时任务
 */
function scheduleOnceReminder(reminder) {
  const { datetime } = reminder.config;
  const targetTime = new Date(datetime);
  const now = new Date();
  
  if (targetTime <= now) {
    console.log(`跳过已过期的单次提醒: ${reminder.title}`);
    return null;
  }
  
  const delay = targetTime - now;
  const timeoutId = setTimeout(() => {
    showReminder(reminder);
    // 单次提醒执行后自动标记为完成
    db.markAsCompleted(reminder.id).catch(err => 
      console.error('标记完成失败:', err)
    );
    scheduledTasks.delete(`reminder_${reminder.id}`);
  }, delay);
  
  console.log(`✓ 单次提醒已调度: ${reminder.title} (${targetTime.toLocaleString('zh-CN')})`);
  return timeoutId;
}

/**
 * 解析"重复提醒"并创建cron任务
 */
function scheduleRecurringReminder(reminder) {
  const { pattern, time } = reminder.config;
  let cronExpression = '';
  
  const [hour, minute] = time.split(':');
  
  switch (pattern) {
    case 'daily': {
      const { dayType } = reminder.config;
      if (dayType === 'workday') {
        // 工作日: 周一到周五
        cronExpression = `${minute} ${hour} * * 1-5`;
      } else if (dayType === 'weekend') {
        // 周末: 周六周日
        cronExpression = `${minute} ${hour} * * 0,6`;
      } else {
        // 每天
        cronExpression = `${minute} ${hour} * * *`;
      }
      break;
    }
    
    case 'weekly': {
      const { daysOfWeek } = reminder.config;
      cronExpression = `${minute} ${hour} * * ${daysOfWeek.join(',')}`;
      break;
    }
    
    case 'monthly': {
      const { dayOfMonth } = reminder.config;
      cronExpression = `${minute} ${hour} ${dayOfMonth} * *`;
      break;
    }
    
    case 'yearly': {
      const { month, day } = reminder.config;
      cronExpression = `${minute} ${hour} ${day} ${month} *`;
      break;
    }
    
    case 'interval': {
      // 间隔提醒需要特殊处理
      return scheduleIntervalReminder(reminder);
    }
    
    default:
      console.error(`未知的重复模式: ${pattern}`);
      return null;
  }
  
  if (!cron.validate(cronExpression)) {
    console.error(`无效的cron表达式: ${cronExpression}`);
    return null;
  }
  
  const task = cron.schedule(cronExpression, () => {
    showReminder(reminder);
  });
  
  console.log(`✓ 重复提醒已调度: ${reminder.title} (${cronExpression})`);
  return task;
}

/**
 * 处理间隔重复提醒
 */
function scheduleIntervalReminder(reminder) {
  const { every, unit, startDate, time } = reminder.config;
  const [hour, minute] = time.split(':');
  
  // 使用每分钟检查一次的方式来实现间隔提醒
  const task = cron.schedule('* * * * *', () => {
    const now = new Date();
    const start = new Date(startDate);
    
    // 检查是否是正确的时间点
    if (now.getHours() !== parseInt(hour) || now.getMinutes() !== parseInt(minute)) {
      return;
    }
    
    // 计算从起始日期到现在的间隔
    const diffTime = now - start;
    let diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (unit === 'week') {
      diffDays = Math.floor(diffDays / 7);
    } else if (unit === 'month') {
      // 简化处理，按30天计算
      diffDays = Math.floor(diffDays / 30);
    }
    
    // 检查是否是间隔日
    if (diffDays % every === 0) {
      showReminder(reminder);
    }
  });
  
  console.log(`✓ 间隔提醒已调度: ${reminder.title} (每${every}${unit})`);
  return task;
}

/**
 * 解析"截止提醒"并创建多个定时任务
 */
function scheduleDeadlineReminder(reminder) {
  const { deadline, remindAt } = reminder.config;
  const deadlineTime = new Date(deadline);
  const now = new Date();
  
  if (deadlineTime <= now) {
    console.log(`跳过已过期的截止提醒: ${reminder.title}`);
    return null;
  }
  
  const tasks = [];
  
  // 为每个提醒点创建定时任务
  remindAt.forEach((remind, index) => {
    const { before, unit } = remind;
    let remindTime = new Date(deadlineTime);
    
    switch (unit) {
      case 'minute':
        remindTime.setMinutes(remindTime.getMinutes() - before);
        break;
      case 'hour':
        remindTime.setHours(remindTime.getHours() - before);
        break;
      case 'day':
        remindTime.setDate(remindTime.getDate() - before);
        break;
    }
    
    if (remindTime <= now) {
      console.log(`跳过已过期的提醒点: ${reminder.title} (提前${before}${unit})`);
      return;
    }
    
    const delay = remindTime - now;
    const timeoutId = setTimeout(() => {
      const message = {
        ...reminder,
        title: `${reminder.title} - 截止提醒`,
        description: `距离截止时间还有${before}${unit === 'minute' ? '分钟' : unit === 'hour' ? '小时' : '天'}\n${reminder.description || ''}`
      };
      showReminder(message);
    }, delay);
    
    tasks.push(timeoutId);
    console.log(`✓ 截止提醒点已调度: ${reminder.title} (提前${before}${unit}, ${remindTime.toLocaleString('zh-CN')})`);
  });
  
  return tasks.length > 0 ? tasks : null;
}

/**
 * 为单个提醒创建调度任务
 */
function scheduleReminder(reminder) {
  const key = `reminder_${reminder.id}`;
  
  // 清除已存在的任务
  if (scheduledTasks.has(key)) {
    cancelSchedule(key);
  }
  
  let task = null;
  
  switch (reminder.type) {
    case 'once':
      task = scheduleOnceReminder(reminder);
      break;
    case 'recurring':
      task = scheduleRecurringReminder(reminder);
      break;
    case 'deadline':
      task = scheduleDeadlineReminder(reminder);
      break;
    default:
      console.error(`未知的提醒类型: ${reminder.type}`);
      return;
  }
  
  if (task) {
    scheduledTasks.set(key, task);
  }
}

/**
 * 取消调度任务
 */
function cancelSchedule(key) {
  const task = scheduledTasks.get(key);
  if (!task) return;
  
  if (Array.isArray(task)) {
    // 截止提醒有多个timeout
    task.forEach(t => clearTimeout(t));
  } else if (task.stop) {
    // cron任务
    task.stop();
  } else {
    // 单个timeout
    clearTimeout(task);
  }
  
  scheduledTasks.delete(key);
}

/**
 * 加载所有启用的提醒并创建调度
 */
async function loadAllSchedules() {
  try {
    console.log('\n正在加载提醒调度...');
    
    // 清除所有现有任务
    scheduledTasks.forEach((task, key) => cancelSchedule(key));
    
    const reminders = await db.getEnabledReminders();
    console.log(`找到 ${reminders.length} 个启用的提醒`);
    
    reminders.forEach(reminder => {
      scheduleReminder(reminder);
    });
    
    console.log('提醒调度加载完成\n');
  } catch (error) {
    console.error('加载提醒调度失败:', error);
  }
}

/**
 * 重新加载调度（用于CRUD操作后更新）
 */
async function reloadSchedules() {
  await loadAllSchedules();
}

module.exports = {
  loadAllSchedules,
  reloadSchedules,
  showReminder
};
