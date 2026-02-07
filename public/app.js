const API_BASE = '/api';
let reminders = [];
let currentFilter = 'all';
let editingId = null;

// DOM元素
const remindersList = document.getElementById('remindersList');
const addBtn = document.getElementById('addBtn');
const modal = document.getElementById('reminderModal');
const modalTitle = document.getElementById('modalTitle');
const reminderForm = document.getElementById('reminderForm');
const closeBtn = document.querySelector('.close');
const cancelBtn = document.getElementById('cancelBtn');
const typeSelect = document.getElementById('type');
const patternSelect = document.getElementById('pattern');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  loadReminders();
  initEventListeners();
});

// 事件监听器
function initEventListeners() {
  // 添加按钮
  addBtn.addEventListener('click', () => openModal());
  
  // 关闭模态框
  closeBtn.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', closeModal);
  window.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  
  // 筛选按钮
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.dataset.filter;
      renderReminders();
    });
  });
  
  // 类型选择变化
  typeSelect.addEventListener('change', handleTypeChange);
  
  // 重复模式变化
  patternSelect.addEventListener('change', handlePatternChange);
  
  // 表单提交
  reminderForm.addEventListener('submit', handleFormSubmit);
  
  // 添加提醒点
  document.getElementById('addRemindAt').addEventListener('click', addRemindAtItem);
}

// 加载提醒列表
async function loadReminders() {
  try {
    const response = await fetch(`${API_BASE}/reminders`);
    if (!response.ok) throw new Error('加载失败');
    reminders = await response.json();
    renderReminders();
  } catch (error) {
    console.error('加载提醒失败:', error);
    alert('加载提醒失败，请刷新页面重试');
  }
}

// 渲染提醒列表
function renderReminders() {
  let filteredReminders = reminders;
  
  if (currentFilter === 'completed') {
    filteredReminders = reminders.filter(r => r.completed);
  } else if (currentFilter !== 'all') {
    filteredReminders = reminders.filter(r => r.type === currentFilter && !r.completed);
  }
  
  if (filteredReminders.length === 0) {
    remindersList.innerHTML = `
      <div class="empty-state">
        <p>暂无提醒事项</p>
      </div>
    `;
    return;
  }
  
  remindersList.innerHTML = filteredReminders.map(reminder => `
    <div class="reminder-card ${reminder.completed ? 'completed' : ''} type-${reminder.type}">
      <div class="reminder-header">
        <div>
          <span class="reminder-title">${escapeHtml(reminder.title)}</span>
          <span class="reminder-type type-${reminder.type}">
            ${getTypeLabel(reminder.type)}
          </span>
        </div>
      </div>
      
      ${reminder.description ? `
        <div class="reminder-description">${escapeHtml(reminder.description)}</div>
      ` : ''}
      
      <div class="reminder-config">
        ${getConfigDisplay(reminder)}
      </div>
      
      <div class="reminder-actions">
        ${!reminder.completed ? `
          <button class="btn btn-secondary btn-sm" onclick="editReminder(${reminder.id})">编辑</button>
          <button class="btn btn-primary btn-sm" onclick="completeReminder(${reminder.id})">完成</button>
        ` : ''}
        <button class="btn btn-danger btn-sm" onclick="deleteReminder(${reminder.id})">删除</button>
      </div>
    </div>
  `).join('');
}

// 获取类型标签
function getTypeLabel(type) {
  const labels = {
    once: '单次',
    recurring: '重复',
    deadline: '截止'
  };
  return labels[type] || type;
}

// 获取配置显示
function getConfigDisplay(reminder) {
  const config = reminder.config;
  
  switch (reminder.type) {
    case 'once':
      return `⏰ ${formatDateTime(config.datetime)}`;
      
    case 'recurring':
      return getRecurringDisplay(config);
      
    case 'deadline':
      return getDeadlineDisplay(config);
      
    default:
      return JSON.stringify(config);
  }
}

// 获取重复提醒显示
function getRecurringDisplay(config) {
  const { pattern, time } = config;
  
  switch (pattern) {
    case 'daily': {
      const dayTypeLabel = {
        all: '每天',
        workday: '工作日',
        weekend: '周末'
      };
      return `🔄 ${dayTypeLabel[config.dayType]} ${time}`;
    }
    
    case 'weekly': {
      const days = config.daysOfWeek.map(d => ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d]);
      return `🔄 每周 ${days.join('、')} ${time}`;
    }
    
    case 'monthly':
      return `🔄 每月${config.dayOfMonth}号 ${time}`;
      
    case 'yearly':
      return `🔄 每年${config.month}月${config.day}日 ${time}`;
      
    case 'interval':
      return `🔄 每隔${config.every}${config.unit === 'day' ? '天' : config.unit === 'week' ? '周' : '月'} ${time}`;
      
    default:
      return '未知模式';
  }
}

// 获取截止提醒显示
function getDeadlineDisplay(config) {
  const remindPoints = config.remindAt.map(r => 
    `提前${r.before}${r.unit === 'minute' ? '分钟' : r.unit === 'hour' ? '小时' : '天'}`
  ).join('、');
  return `⏱ 截止: ${formatDateTime(config.deadline)}<br>提醒: ${remindPoints}`;
}

// 格式化日期时间
function formatDateTime(datetime) {
  const date = new Date(datetime);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// HTML转义
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 打开模态框
function openModal(reminder = null) {
  editingId = reminder ? reminder.id : null;
  modalTitle.textContent = reminder ? '编辑提醒' : '新增提醒';
  
  if (reminder) {
    document.getElementById('reminderId').value = reminder.id;
    document.getElementById('title').value = reminder.title;
    document.getElementById('description').value = reminder.description || '';
    document.getElementById('type').value = reminder.type;
    handleTypeChange();
    fillConfigForm(reminder);
  } else {
    reminderForm.reset();
    document.getElementById('reminderId').value = '';
    hideAllConfigs();
  }
  
  modal.style.display = 'block';
}

// 关闭模态框
function closeModal() {
  modal.style.display = 'none';
  reminderForm.reset();
  editingId = null;
}

// 处理类型变化
function handleTypeChange() {
  hideAllConfigs();
  const type = typeSelect.value;
  
  if (type === 'once') {
    document.getElementById('onceConfig').style.display = 'block';
  } else if (type === 'recurring') {
    document.getElementById('recurringConfig').style.display = 'block';
  } else if (type === 'deadline') {
    document.getElementById('deadlineConfig').style.display = 'block';
  }
}

// 处理重复模式变化
function handlePatternChange() {
  document.querySelectorAll('.sub-config').forEach(el => el.style.display = 'none');
  const pattern = patternSelect.value;
  
  if (pattern === 'daily') {
    document.getElementById('dailyConfig').style.display = 'block';
  } else if (pattern === 'weekly') {
    document.getElementById('weeklyConfig').style.display = 'block';
  } else if (pattern === 'monthly') {
    document.getElementById('monthlyConfig').style.display = 'block';
  } else if (pattern === 'yearly') {
    document.getElementById('yearlyConfig').style.display = 'block';
  } else if (pattern === 'interval') {
    document.getElementById('intervalConfig').style.display = 'block';
  }
}

// 隐藏所有配置区域
function hideAllConfigs() {
  document.querySelectorAll('.config-section').forEach(el => el.style.display = 'none');
  document.querySelectorAll('.sub-config').forEach(el => el.style.display = 'none');
}

// 填充配置表单
function fillConfigForm(reminder) {
  const config = reminder.config;
  
  switch (reminder.type) {
    case 'once':
      document.getElementById('onceDatetime').value = formatDateTimeLocal(config.datetime);
      break;
      
    case 'recurring':
      document.getElementById('pattern').value = config.pattern;
      document.getElementById('time').value = config.time;
      handlePatternChange();
      
      if (config.pattern === 'daily') {
        document.getElementById('dayType').value = config.dayType;
      } else if (config.pattern === 'weekly') {
        config.daysOfWeek.forEach(day => {
          const checkbox = document.querySelector(`input[name="daysOfWeek"][value="${day}"]`);
          if (checkbox) checkbox.checked = true;
        });
      } else if (config.pattern === 'monthly') {
        document.getElementById('dayOfMonth').value = config.dayOfMonth;
      } else if (config.pattern === 'yearly') {
        document.getElementById('month').value = config.month;
        document.getElementById('day').value = config.day;
      } else if (config.pattern === 'interval') {
        document.getElementById('every').value = config.every;
        document.getElementById('unit').value = config.unit;
        document.getElementById('startDate').value = config.startDate;
      }
      break;
      
    case 'deadline':
      document.getElementById('deadline').value = formatDateTimeLocal(config.deadline);
      
      // 清空现有提醒点
      const remindAtList = document.getElementById('remindAtList');
      remindAtList.innerHTML = '';
      
      // 添加提醒点
      config.remindAt.forEach(remind => {
        addRemindAtItem(remind);
      });
      break;
  }
}

// 格式化为datetime-local输入格式
function formatDateTimeLocal(datetime) {
  const date = new Date(datetime);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// 添加提醒点
function addRemindAtItem(remind = null) {
  const remindAtList = document.getElementById('remindAtList');
  const item = document.createElement('div');
  item.className = 'remind-at-item';
  item.innerHTML = `
    <input type="number" class="remind-before" min="1" placeholder="数字" value="${remind ? remind.before : 1}">
    <select class="remind-unit">
      <option value="minute" ${remind && remind.unit === 'minute' ? 'selected' : ''}>分钟</option>
      <option value="hour" ${remind && remind.unit === 'hour' ? 'selected' : ''}>小时</option>
      <option value="day" ${!remind || remind.unit === 'day' ? 'selected' : ''}>天</option>
    </select>
    <span>前提醒</span>
    <button type="button" class="btn btn-danger btn-sm" onclick="this.parentElement.remove()">删除</button>
  `;
  remindAtList.appendChild(item);
}

// 处理表单提交
async function handleFormSubmit(e) {
  e.preventDefault();
  
  const type = typeSelect.value;
  const data = {
    title: document.getElementById('title').value.trim(),
    description: document.getElementById('description').value.trim(),
    type,
    config: getConfigFromForm(type)
  };
  
  if (!data.config) {
    alert('请完整填写配置信息');
    return;
  }
  
  try {
    const url = editingId ? `${API_BASE}/reminders/${editingId}` : `${API_BASE}/reminders`;
    const method = editingId ? 'PUT' : 'POST';
    
    if (editingId) {
      data.enabled = true;
      data.completed = false;
    }
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '操作失败');
    }
    
    closeModal();
    await loadReminders();
    alert(editingId ? '提醒更新成功' : '提醒创建成功');
  } catch (error) {
    console.error('保存失败:', error);
    alert(error.message || '保存失败，请重试');
  }
}

// 从表单获取配置
function getConfigFromForm(type) {
  switch (type) {
    case 'once': {
      const datetime = document.getElementById('onceDatetime').value;
      if (!datetime) return null;
      return { datetime };
    }
    
    case 'recurring': {
      const pattern = patternSelect.value;
      const time = document.getElementById('time').value;
      if (!pattern || !time) return null;
      
      const config = { pattern, time };
      
      if (pattern === 'daily') {
        config.dayType = document.getElementById('dayType').value;
      } else if (pattern === 'weekly') {
        const daysOfWeek = Array.from(document.querySelectorAll('input[name="daysOfWeek"]:checked'))
          .map(cb => parseInt(cb.value));
        if (daysOfWeek.length === 0) return null;
        config.daysOfWeek = daysOfWeek;
      } else if (pattern === 'monthly') {
        const dayOfMonth = parseInt(document.getElementById('dayOfMonth').value);
        if (!dayOfMonth) return null;
        config.dayOfMonth = dayOfMonth;
      } else if (pattern === 'yearly') {
        const month = parseInt(document.getElementById('month').value);
        const day = parseInt(document.getElementById('day').value);
        if (!month || !day) return null;
        config.month = month;
        config.day = day;
      } else if (pattern === 'interval') {
        const every = parseInt(document.getElementById('every').value);
        const unit = document.getElementById('unit').value;
        const startDate = document.getElementById('startDate').value;
        if (!every || !startDate) return null;
        config.every = every;
        config.unit = unit;
        config.startDate = startDate;
      }
      
      return config;
    }
    
    case 'deadline': {
      const deadline = document.getElementById('deadline').value;
      if (!deadline) return null;
      
      const remindAtItems = document.querySelectorAll('.remind-at-item');
      const remindAt = Array.from(remindAtItems).map(item => ({
        before: parseInt(item.querySelector('.remind-before').value),
        unit: item.querySelector('.remind-unit').value
      }));
      
      if (remindAt.length === 0) return null;
      
      return { deadline, remindAt };
    }
    
    default:
      return null;
  }
}

// 编辑提醒
async function editReminder(id) {
  const reminder = reminders.find(r => r.id === id);
  if (!reminder) return;
  openModal(reminder);
}

// 完成提醒
async function completeReminder(id) {
  if (!confirm('确定要标记此提醒为已完成吗？')) return;
  
  try {
    const response = await fetch(`${API_BASE}/reminders/${id}/complete`, {
      method: 'PATCH'
    });
    
    if (!response.ok) throw new Error('操作失败');
    
    await loadReminders();
  } catch (error) {
    console.error('标记失败:', error);
    alert('操作失败，请重试');
  }
}

// 删除提醒
async function deleteReminder(id) {
  if (!confirm('确定要删除此提醒吗？')) return;
  
  try {
    const response = await fetch(`${API_BASE}/reminders/${id}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) throw new Error('删除失败');
    
    await loadReminders();
  } catch (error) {
    console.error('删除失败:', error);
    alert('删除失败，请重试');
  }
}
