const express = require('express');
const router = express.Router();
const db = require('../db');

// 获取所有提醒
router.get('/', async (req, res) => {
  try {
    const reminders = await db.getAllReminders();
    res.json(reminders);
  } catch (error) {
    console.error('获取提醒列表失败:', error);
    res.status(500).json({ error: '获取提醒列表失败' });
  }
});

// 根据ID获取提醒
router.get('/:id', async (req, res) => {
  try {
    const reminder = await db.getReminderById(req.params.id);
    if (!reminder) {
      return res.status(404).json({ error: '提醒不存在' });
    }
    res.json(reminder);
  } catch (error) {
    console.error('获取提醒失败:', error);
    res.status(500).json({ error: '获取提醒失败' });
  }
});

// 创建新提醒
router.post('/', async (req, res) => {
  try {
    const { title, description, type, config } = req.body;
    
    // 验证必填字段
    if (!title || !type || !config) {
      return res.status(400).json({ error: '缺少必填字段' });
    }
    
    // 验证提醒类型
    if (!['once', 'recurring', 'deadline'].includes(type)) {
      return res.status(400).json({ error: '无效的提醒类型' });
    }
    
    const id = await db.createReminder({ title, description, type, config });
    
    // 重新加载调度器
    const scheduler = require('../scheduler');
    await scheduler.reloadSchedules();
    
    res.status(201).json({ id, message: '提醒创建成功' });
  } catch (error) {
    console.error('创建提醒失败:', error);
    res.status(500).json({ error: '创建提醒失败' });
  }
});

// 更新提醒
router.put('/:id', async (req, res) => {
  try {
    const { title, description, type, config, enabled, completed } = req.body;
    
    // 验证必填字段
    if (!title || !type || !config) {
      return res.status(400).json({ error: '缺少必填字段' });
    }
    
    const success = await db.updateReminder(req.params.id, {
      title,
      description,
      type,
      config,
      enabled: enabled !== undefined ? enabled : true,
      completed: completed !== undefined ? completed : false
    });
    
    if (!success) {
      return res.status(404).json({ error: '提醒不存在' });
    }
    
    // 重新加载调度器
    const scheduler = require('../scheduler');
    await scheduler.reloadSchedules();
    
    res.json({ message: '提醒更新成功' });
  } catch (error) {
    console.error('更新提醒失败:', error);
    res.status(500).json({ error: '更新提醒失败' });
  }
});

// 标记提醒为完成
router.patch('/:id/complete', async (req, res) => {
  try {
    const success = await db.markAsCompleted(req.params.id);
    if (!success) {
      return res.status(404).json({ error: '提醒不存在' });
    }
    res.json({ message: '提醒已标记为完成' });
  } catch (error) {
    console.error('标记提醒失败:', error);
    res.status(500).json({ error: '标记提醒失败' });
  }
});

// 删除提醒
router.delete('/:id', async (req, res) => {
  try {
    const success = await db.deleteReminder(req.params.id);
    if (!success) {
      return res.status(404).json({ error: '提醒不存在' });
    }
    
    // 重新加载调度器
    const scheduler = require('../scheduler');
    await scheduler.reloadSchedules();
    
    res.json({ message: '提醒删除成功' });
  } catch (error) {
    console.error('删除提醒失败:', error);
    res.status(500).json({ error: '删除提醒失败' });
  }
});

module.exports = router;
