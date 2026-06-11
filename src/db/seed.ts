import { query, pool } from '../db/connection';

const seedData = {
  delivery_tasks: [
    { task_no: 'DT-2024-001', task_name: '朝阳区望京花园配送', status: 'delivered', customer_id: 'CUST-001', customer_name: '张伟', address: '北京市朝阳区望京花园12号楼3单元501', driver_id: 'DRV-001', driver_name: '李明', shift_id: 'SHIFT-001', scheduled_date: '2024-01-15 09:00:00' },
    { task_no: 'DT-2024-002', task_name: '海淀区中关村配送', status: 'failed', customer_id: 'CUST-002', customer_name: '王芳', address: '北京市海淀区中关村大街88号', driver_id: 'DRV-002', driver_name: '赵强', shift_id: 'SHIFT-002', scheduled_date: '2024-01-15 10:00:00' },
    { task_no: 'DT-2024-003', task_name: '西城区金融街配送', status: 'rescheduled', customer_id: 'CUST-003', customer_name: '刘洋', address: '北京市西城区金融街7号', driver_id: 'DRV-003', driver_name: '孙伟', shift_id: 'SHIFT-003', scheduled_date: '2024-01-15 14:00:00' },
    { task_no: 'DT-2024-004', task_name: '东城区王府井配送', status: 'returned', customer_id: 'CUST-004', customer_name: '陈静', address: '北京市东城区王府井大街22号', driver_id: 'DRV-001', driver_name: '李明', shift_id: 'SHIFT-001', scheduled_date: '2024-01-16 09:00:00' },
    { task_no: 'DT-2024-005', task_name: '丰台区总部基地配送', status: 'in_transit', customer_id: 'CUST-005', customer_name: '杨磊', address: '北京市丰台区总部基地18区3号楼', driver_id: 'DRV-004', driver_name: '周涛', shift_id: 'SHIFT-004', scheduled_date: '2024-01-16 11:00:00' },
    { task_no: 'DT-2024-006', task_name: '通州区梨园配送', status: 'pending', customer_id: 'CUST-006', customer_name: '赵丽', address: '北京市通州区梨园镇云景东路', driver_id: 'DRV-005', driver_name: '吴刚', shift_id: 'SHIFT-005', scheduled_date: '2024-01-17 09:00:00' },
    { task_no: 'DT-2024-007', task_name: '大兴区亦庄配送', status: 'closed', customer_id: 'CUST-007', customer_name: '黄敏', address: '北京市大兴区亦庄开发区科创十一街', driver_id: 'DRV-002', driver_name: '赵强', shift_id: 'SHIFT-002', scheduled_date: '2024-01-14 15:00:00' },
    { task_no: 'DT-2024-008', task_name: '昌平区回龙观配送', status: 'failed', customer_id: 'CUST-008', customer_name: '周杰', address: '北京市昌平区回龙观东大街', driver_id: 'DRV-003', driver_name: '孙伟', shift_id: 'SHIFT-003', scheduled_date: '2024-01-16 10:00:00' },
    { task_no: 'DT-2024-009', task_name: '顺义区后沙峪配送', status: 'delivered', customer_id: 'CUST-009', customer_name: '吴霞', address: '北京市顺义区后沙峪镇裕民大街', driver_id: 'DRV-004', driver_name: '周涛', shift_id: 'SHIFT-004', scheduled_date: '2024-01-15 13:00:00' },
    { task_no: 'DT-2024-010', task_name: '房山区长阳配送', status: 'failed', customer_id: 'CUST-010', customer_name: '郑浩', address: '北京市房山区长阳镇京良路', driver_id: 'DRV-005', driver_name: '吴刚', shift_id: 'SHIFT-005', scheduled_date: '2024-01-16 14:00:00' },
    { task_no: 'DT-2024-011', task_name: '望京花园二次配送', status: 'pending', customer_id: 'CUST-001', customer_name: '张伟', address: '北京市朝阳区望京花园12号楼3单元501', driver_id: 'DRV-001', driver_name: '李明', shift_id: 'SHIFT-001', scheduled_date: '2024-01-18 09:00:00' },
    { task_no: 'DT-2024-012', task_name: '中关村大街复投配送', status: 'failed', customer_id: 'CUST-002', customer_name: '王芳', address: '北京市海淀区中关村大街88号', driver_id: 'DRV-002', driver_name: '赵强', shift_id: 'SHIFT-002', scheduled_date: '2024-01-18 10:00:00' },
  ],
  failure_reasons: [
    { category: 'customer', reason_code: 'CUST-001', reason_desc: '客户不在家，电话联系无人接听', target_type: 'delivery_task', target_id: 'DT-2024-002', status: 'confirmed', suggested_reschedule_strategy: '改约至客户下班后18:00-20:00时段' },
    { category: 'address', reason_code: 'ADDR-001', reason_desc: '地址信息模糊，缺少楼栋号和单元号', target_type: 'delivery_task', target_id: 'DT-2024-004', status: 'pending_review', suggested_reschedule_strategy: '联系客户确认详细地址后再安排配送' },
    { category: 'driver', reason_code: 'DRV-001', reason_desc: '司机车辆故障导致配送延误', target_type: 'delivery_task', target_id: 'DT-2024-008', status: 'confirmed', suggested_reschedule_strategy: '更换备用车辆或安排其他司机代送' },
    { category: 'station', reason_code: 'STN-001', reason_desc: '站点分拣错误导致包裹错发', target_type: 'delivery_task', target_id: 'DT-2024-010', status: 'appealed', suggested_reschedule_strategy: '重新分拣后安排次日优先配送' },
    { category: 'customer', reason_code: 'CUST-002', reason_desc: '客户临时出差，要求延期配送', target_type: 'delivery_task', target_id: 'DT-2024-003', status: 'confirmed', suggested_reschedule_strategy: '改约至客户返回后，备注客户可收时段' },
    { category: 'address', reason_code: 'ADDR-002', reason_desc: '小区门禁升级，司机无法进入', target_type: 'delivery_task', target_id: 'DT-2024-012', status: 'pending_review', suggested_reschedule_strategy: '联系物业获取临时通行权限或安排客户自取' },
    { category: 'customer', reason_code: 'CUST-003', reason_desc: '客户拒收，包裹外包装破损', target_type: 'delivery_task', target_id: 'DT-2024-004', status: 'rejected', suggested_reschedule_strategy: '退回站点检查后重新包装配送' },
    { category: 'address', reason_code: 'ADDR-003', reason_desc: '地址为办公楼，周末无人签收', target_type: 'delivery_task', target_id: 'DT-2024-008', status: 'confirmed', suggested_reschedule_strategy: '改约至工作日配送' },
    { category: 'driver', reason_code: 'DRV-002', reason_desc: '司机不熟悉路线导致超时', target_type: 'delivery_task', target_id: 'DT-2024-010', status: 'pending_review', suggested_reschedule_strategy: '安排熟悉路线的司机或提供导航支持' },
    { category: 'station', reason_code: 'STN-002', reason_desc: '站点出库延迟导致错过配送窗口', target_type: 'delivery_task', target_id: 'DT-2024-002', status: 'confirmed', suggested_reschedule_strategy: '优化出库流程，提前安排次日配送' },
  ],
  reschedule_windows: [
    { owner_id: 'OWN-001', owner_name: '朝阳调度站', window_name: '望京片区上午改约窗口', start_time: '2024-01-18 09:00:00', end_time: '2024-01-18 12:00:00', max_capacity: 15, current_bookings: 8, status: 'available', matched_shift_ids: ['SHIFT-001', 'SHIFT-002'] },
    { owner_id: 'OWN-002', owner_name: '海淀调度站', window_name: '中关村下午改约窗口', start_time: '2024-01-18 14:00:00', end_time: '2024-01-18 17:00:00', max_capacity: 20, current_bookings: 18, status: 'booked', matched_shift_ids: ['SHIFT-003'] },
    { owner_id: 'OWN-003', owner_name: '西城调度站', window_name: '金融街晚间改约窗口', start_time: '2024-01-18 18:00:00', end_time: '2024-01-18 20:00:00', max_capacity: 10, current_bookings: 3, status: 'available', matched_shift_ids: ['SHIFT-001', 'SHIFT-004'] },
    { owner_id: 'OWN-001', owner_name: '朝阳调度站', window_name: '望京片区周末改约窗口', start_time: '2024-01-20 09:00:00', end_time: '2024-01-20 17:00:00', max_capacity: 25, current_bookings: 12, status: 'available', matched_shift_ids: ['SHIFT-001', 'SHIFT-002', 'SHIFT-005'] },
    { owner_id: 'OWN-004', owner_name: '丰台调度站', window_name: '总部基地上午改约窗口', start_time: '2024-01-19 09:00:00', end_time: '2024-01-19 12:00:00', max_capacity: 12, current_bookings: 12, status: 'booked', matched_shift_ids: ['SHIFT-004'] },
    { owner_id: 'OWN-005', owner_name: '通州调度站', window_name: '梨园片区下午改约窗口', start_time: '2024-01-19 14:00:00', end_time: '2024-01-19 17:00:00', max_capacity: 8, current_bookings: 2, status: 'available', matched_shift_ids: ['SHIFT-005'] },
    { owner_id: 'OWN-002', owner_name: '海淀调度站', window_name: '中关村周末改约窗口', start_time: '2024-01-21 10:00:00', end_time: '2024-01-21 16:00:00', max_capacity: 18, current_bookings: 5, status: 'available', matched_shift_ids: ['SHIFT-002', 'SHIFT-003'] },
    { owner_id: 'OWN-006', owner_name: '昌平调度站', window_name: '回龙观上午改约窗口', start_time: '2024-01-19 09:00:00', end_time: '2024-01-19 11:30:00', max_capacity: 10, current_bookings: 7, status: 'available', matched_shift_ids: ['SHIFT-003'] },
  ],
  driver_shifts: [
    { shift_no: 'SHIFT-001', driver_id: 'DRV-001', driver_name: '李明', time_window_start: '2024-01-15 08:00:00', time_window_end: '2024-01-15 17:00:00', station_id: 'STN-001', station_name: '朝阳调度站', assigned_task_count: 12, completed_task_count: 10, failed_task_count: 2, status: 'completed' },
    { shift_no: 'SHIFT-002', driver_id: 'DRV-002', driver_name: '赵强', time_window_start: '2024-01-15 08:00:00', time_window_end: '2024-01-15 17:00:00', station_id: 'STN-002', station_name: '海淀调度站', assigned_task_count: 15, completed_task_count: 11, failed_task_count: 4, status: 'abnormal' },
    { shift_no: 'SHIFT-003', driver_id: 'DRV-003', driver_name: '孙伟', time_window_start: '2024-01-16 08:00:00', time_window_end: '2024-01-16 17:00:00', station_id: 'STN-003', station_name: '西城调度站', assigned_task_count: 10, completed_task_count: 8, failed_task_count: 2, status: 'completed' },
    { shift_no: 'SHIFT-004', driver_id: 'DRV-004', driver_name: '周涛', time_window_start: '2024-01-16 08:00:00', time_window_end: '2024-01-16 17:00:00', station_id: 'STN-004', station_name: '丰台调度站', assigned_task_count: 8, completed_task_count: 7, failed_task_count: 1, status: 'completed' },
    { shift_no: 'SHIFT-005', driver_id: 'DRV-005', driver_name: '吴刚', time_window_start: '2024-01-17 08:00:00', time_window_end: '2024-01-17 17:00:00', station_id: 'STN-005', station_name: '通州调度站', assigned_task_count: 14, completed_task_count: 9, failed_task_count: 5, status: 'abnormal' },
    { shift_no: 'SHIFT-006', driver_id: 'DRV-001', driver_name: '李明', time_window_start: '2024-01-18 08:00:00', time_window_end: '2024-01-18 17:00:00', station_id: 'STN-001', station_name: '朝阳调度站', assigned_task_count: 10, completed_task_count: 0, failed_task_count: 0, status: 'in_progress' },
    { shift_no: 'SHIFT-007', driver_id: 'DRV-002', driver_name: '赵强', time_window_start: '2024-01-18 08:00:00', time_window_end: '2024-01-18 17:00:00', station_id: 'STN-002', station_name: '海淀调度站', assigned_task_count: 12, completed_task_count: 0, failed_task_count: 0, status: 'scheduled' },
    { shift_no: 'SHIFT-008', driver_id: 'DRV-003', driver_name: '孙伟', time_window_start: '2024-01-19 08:00:00', time_window_end: '2024-01-19 17:00:00', station_id: 'STN-003', station_name: '西城调度站', assigned_task_count: 0, completed_task_count: 0, failed_task_count: 0, status: 'scheduled' },
    { shift_no: 'SHIFT-009', driver_id: 'DRV-006', driver_name: '钱进', time_window_start: '2024-01-15 08:00:00', time_window_end: '2024-01-15 17:00:00', station_id: 'STN-006', station_name: '大兴调度站', assigned_task_count: 9, completed_task_count: 9, failed_task_count: 0, status: 'completed' },
    { shift_no: 'SHIFT-010', driver_id: 'DRV-007', driver_name: '韩冰', time_window_start: '2024-01-16 08:00:00', time_window_end: '2024-01-16 17:00:00', station_id: 'STN-007', station_name: '昌平调度站', assigned_task_count: 11, completed_task_count: 6, failed_task_count: 5, status: 'abnormal' },
  ],
  customer_notes: [
    { customer_id: 'CUST-001', customer_name: '张伟', task_id: 'DT-2024-001', note_content: '客户希望工作日配送，周末经常不在家', note_type: 'preference', created_by: 'OP-001' },
    { customer_id: 'CUST-002', customer_name: '王芳', task_id: 'DT-2024-002', note_content: '地址信息需要补充：中关村大街88号A座12层', note_type: 'address_correction', created_by: 'OP-002' },
    { customer_id: 'CUST-003', customer_name: '刘洋', task_id: 'DT-2024-003', note_content: '客户出差至1月20日返回，请安排之后配送', note_type: 'schedule', created_by: 'OP-001' },
    { customer_id: 'CUST-004', customer_name: '陈静', task_id: 'DT-2024-004', note_content: '小区门禁严格，需提前联系客户下楼取件', note_type: 'delivery_instruction', created_by: 'OP-003' },
    { customer_id: 'CUST-008', customer_name: '周杰', task_id: 'DT-2024-008', note_content: '办公楼周末无人，仅工作日可配送', note_type: 'schedule', created_by: 'OP-002' },
    { customer_id: 'CUST-010', customer_name: '郑浩', task_id: 'DT-2024-010', note_content: '客户反馈包裹外包装有破损，要求检查后重新配送', note_type: 'complaint', created_by: 'OP-001' },
    { customer_id: 'CUST-001', customer_name: '张伟', task_id: 'DT-2024-011', note_content: '二次配送确认客户在家，电话联系畅通', note_type: 'confirmation', created_by: 'OP-003' },
    { customer_id: 'CUST-005', customer_name: '杨磊', task_id: 'DT-2024-005', note_content: '客户备注：放门口鞋柜即可', note_type: 'delivery_instruction', created_by: 'OP-002' },
  ],
  sign_attempts: [
    { task_id: 'DT-2024-002', task_no: 'DT-2024-002', customer_id: 'CUST-002', address: '北京市海淀区中关村大街88号', risk_level: 'medium', attempt_count: 1, status: 'failed', conclusion: '客户不在家', handler_id: 'DRV-002', handled_at: '2024-01-15 10:30:00' },
    { task_id: 'DT-2024-004', task_no: 'DT-2024-004', customer_id: 'CUST-004', address: '北京市东城区王府井大街22号', risk_level: 'high', attempt_count: 2, status: 'pending_review', conclusion: null, handler_id: null, handled_at: null },
    { task_id: 'DT-2024-008', task_no: 'DT-2024-008', customer_id: 'CUST-008', address: '北京市昌平区回龙观东大街', risk_level: 'medium', attempt_count: 1, status: 'failed', conclusion: '办公楼周末无人', handler_id: 'DRV-003', handled_at: '2024-01-16 10:45:00' },
    { task_id: 'DT-2024-010', task_no: 'DT-2024-010', customer_id: 'CUST-010', address: '北京市房山区长阳镇京良路', risk_level: 'critical', attempt_count: 3, status: 'pending_review', conclusion: '连续3次失败，地址信息需核实', handler_id: null, handled_at: null },
    { task_id: 'DT-2024-012', task_no: 'DT-2024-012', customer_id: 'CUST-002', address: '北京市海淀区中关村大街88号', risk_level: 'high', attempt_count: 2, status: 'failed', conclusion: '地址信息模糊，缺少楼栋号', handler_id: 'DRV-002', handled_at: '2024-01-18 10:30:00' },
    { task_id: 'DT-2024-001', task_no: 'DT-2024-001', customer_id: 'CUST-001', address: '北京市朝阳区望京花园12号楼3单元501', risk_level: 'low', attempt_count: 1, status: 'success', conclusion: '成功签收', handler_id: 'DRV-001', handled_at: '2024-01-15 09:15:00' },
    { task_id: 'DT-2024-003', task_no: 'DT-2024-003', customer_id: 'CUST-003', address: '北京市西城区金融街7号', risk_level: 'low', attempt_count: 1, status: 'failed', conclusion: '客户出差', handler_id: 'DRV-003', handled_at: '2024-01-15 14:20:00' },
    { task_id: 'DT-2024-009', task_no: 'DT-2024-009', customer_id: 'CUST-009', address: '北京市顺义区后沙峪镇裕民大街', risk_level: 'low', attempt_count: 1, status: 'success', conclusion: '成功签收', handler_id: 'DRV-004', handled_at: '2024-01-15 13:10:00' },
  ],
  review_tags: [
    { tag_name: '地址信息模糊', tag_category: 'address_issue', description: '地址缺少关键信息如楼栋号、单元号或门牌号', hit_count: 15 },
    { tag_name: '客户不在家', tag_category: 'customer_issue', description: '配送时客户不在家且无法电话联系', hit_count: 28 },
    { tag_name: '办公楼周末无人', tag_category: 'schedule_conflict', description: '配送地址为办公楼，周末无人签收', hit_count: 12 },
    { tag_name: '门禁限制', tag_category: 'access_issue', description: '小区或办公楼门禁严格，司机无法进入', hit_count: 8 },
    { tag_name: '包裹破损', tag_category: 'package_issue', description: '包裹在运输过程中出现破损', hit_count: 5 },
    { tag_name: '连续失败复发', tag_category: 'recurrence', description: '同一地址连续多次配送失败', hit_count: 7 },
    { tag_name: '改约成功', tag_category: 'reschedule_success', description: '改约后成功完成配送', hit_count: 22 },
    { tag_name: '返站件', tag_category: 'returned', description: '配送失败后退回站点的包裹', hit_count: 10 },
    { tag_name: '首次成功', tag_category: 'first_success', description: '首次配送即成功签收', hit_count: 45 },
    { tag_name: '司机路线不熟', tag_category: 'driver_issue', description: '司机不熟悉配送路线导致超时或失败', hit_count: 6 },
  ],
  rule_configs: [
    { rule_key: 'failure_category_strategy', rule_name: '失败原因分类改约策略', rule_desc: '根据失败原因分类自动匹配改约策略', rule_type: 'reschedule', is_enabled: true, config_json: { customer: '改约至客户可收时段', address: '核实地址后安排', driver: '更换司机或路线', station: '优化流程后优先配送' } },
    { rule_key: 'recurrence_threshold', rule_name: '失败复发率预警阈值', rule_desc: '同一地址连续失败次数达到阈值时触发预警', rule_type: 'warning', is_enabled: true, config_json: { threshold: 3, action: '自动生成地址修正建议' } },
    { rule_key: 'window_shift_matching', rule_name: '改约窗口司机班次匹配规则', rule_desc: '改约窗口必须匹配司机班次和客户可收时段', rule_type: 'matching', is_enabled: true, config_json: { require_shift_match: true, require_customer_availability: true, max_hold_days: 7 } },
    { rule_key: 'first_success_score', rule_name: '首次成功率评分规则', rule_desc: '根据历史数据计算首次配送成功率评分', rule_type: 'scoring', is_enabled: true, config_json: { base_score: 100, high_risk_deduct: 15, address_issue_deduct: 20, customer_issue_deduct: 10 } },
    { rule_key: 'risk_level_escalation', rule_name: '风险等级升级规则', rule_desc: '根据签收尝试记录自动升级风险等级', rule_type: 'escalation', is_enabled: true, config_json: { medium_to_high: 2, high_to_critical: 3, review_required: true } },
  ],
  audit_logs: [
    { action: 'create', entity_type: 'delivery_task', entity_id: 'DT-2024-001', operator_id: 'OP-001', operator_name: '调度员张三', detail: '创建配送任务 DT-2024-001' },
    { action: 'transition', entity_type: 'delivery_task', entity_id: 'DT-2024-001', operator_id: 'DRV-001', operator_name: '司机李明', detail: '状态流转: pending -> in_transit' },
    { action: 'transition', entity_type: 'delivery_task', entity_id: 'DT-2024-001', operator_id: 'DRV-001', operator_name: '司机李明', detail: '状态流转: in_transit -> delivered' },
    { action: 'create', entity_type: 'failure_reason', entity_id: 'FR-001', operator_id: 'DRV-002', operator_name: '司机赵强', detail: '创建失败原因 CUST-001' },
    { action: 'review', entity_type: 'failure_reason', entity_id: 'FR-001', operator_id: 'OP-002', operator_name: '站长李四', detail: '复核失败原因: confirmed' },
    { action: 'create', entity_type: 'reschedule_window', entity_id: 'RW-001', operator_id: 'OP-001', operator_name: '调度员张三', detail: '创建改约窗口 望京片区上午改约窗口' },
    { action: 'update', entity_type: 'driver_shift', entity_id: 'SHIFT-002', operator_id: 'OP-003', operator_name: '站长王五', detail: '更新司机班次状态为 abnormal' },
    { action: 'create', entity_type: 'review_tag', entity_id: 'RT-001', operator_id: 'OP-001', operator_name: '调度员张三', detail: '创建复盘标签 地址信息模糊' },
  ],
};

async function seed() {
  console.log('Starting seed data insertion...');

  await query('DELETE FROM audit_logs');
  await query('DELETE FROM rule_configs');
  await query('DELETE FROM review_tags');
  await query('DELETE FROM sign_attempts');
  await query('DELETE FROM customer_notes');
  await query('DELETE FROM driver_shifts');
  await query('DELETE FROM reschedule_windows');
  await query('DELETE FROM failure_reasons');
  await query('DELETE FROM delivery_tasks');

  for (const task of seedData.delivery_tasks) {
    await query(
      `INSERT INTO delivery_tasks (task_no, task_name, status, customer_id, customer_name, address, driver_id, driver_name, shift_id, scheduled_date, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
      [task.task_no, task.task_name, task.status, task.customer_id, task.customer_name, task.address, task.driver_id, task.driver_name, task.shift_id, task.scheduled_date]
    );
  }
  console.log(`Inserted ${seedData.delivery_tasks.length} delivery tasks`);

  for (const reason of seedData.failure_reasons) {
    await query(
      `INSERT INTO failure_reasons (category, reason_code, reason_desc, target_type, target_id, status, suggested_reschedule_strategy, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
      [reason.category, reason.reason_code, reason.reason_desc, reason.target_type, reason.target_id, reason.status, reason.suggested_reschedule_strategy]
    );
  }
  console.log(`Inserted ${seedData.failure_reasons.length} failure reasons`);

  for (const window of seedData.reschedule_windows) {
    await query(
      `INSERT INTO reschedule_windows (owner_id, owner_name, window_name, start_time, end_time, max_capacity, current_bookings, status, matched_shift_ids, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())`,
      [window.owner_id, window.owner_name, window.window_name, window.start_time, window.end_time, window.max_capacity, window.current_bookings, window.status, JSON.stringify(window.matched_shift_ids)]
    );
  }
  console.log(`Inserted ${seedData.reschedule_windows.length} reschedule windows`);

  for (const shift of seedData.driver_shifts) {
    await query(
      `INSERT INTO driver_shifts (shift_no, driver_id, driver_name, time_window_start, time_window_end, station_id, station_name, assigned_task_count, completed_task_count, failed_task_count, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())`,
      [shift.shift_no, shift.driver_id, shift.driver_name, shift.time_window_start, shift.time_window_end, shift.station_id, shift.station_name, shift.assigned_task_count, shift.completed_task_count, shift.failed_task_count, shift.status]
    );
  }
  console.log(`Inserted ${seedData.driver_shifts.length} driver shifts`);

  for (const note of seedData.customer_notes) {
    await query(
      `INSERT INTO customer_notes (customer_id, customer_name, task_id, note_content, note_type, status, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
      [note.customer_id, note.customer_name, note.task_id, note.note_content, note.note_type, 'active', note.created_by]
    );
  }
  console.log(`Inserted ${seedData.customer_notes.length} customer notes`);

  for (const attempt of seedData.sign_attempts) {
    await query(
      `INSERT INTO sign_attempts (task_id, task_no, customer_id, address, risk_level, attempt_count, status, conclusion, handler_id, handled_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
      [attempt.task_id, attempt.task_no, attempt.customer_id, attempt.address, attempt.risk_level, attempt.attempt_count, attempt.status, attempt.conclusion, attempt.handler_id, attempt.handled_at]
    );
  }
  console.log(`Inserted ${seedData.sign_attempts.length} sign attempts`);

  for (const tag of seedData.review_tags) {
    await query(
      `INSERT INTO review_tags (tag_name, tag_category, description, hit_count, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [tag.tag_name, tag.tag_category, tag.description, tag.hit_count, 'active']
    );
  }
  console.log(`Inserted ${seedData.review_tags.length} review tags`);

  for (const rule of seedData.rule_configs) {
    await query(
      `INSERT INTO rule_configs (rule_key, rule_name, rule_desc, rule_type, is_enabled, config_json, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
      [rule.rule_key, rule.rule_name, rule.rule_desc, rule.rule_type, rule.is_enabled, JSON.stringify(rule.config_json)]
    );
  }
  console.log(`Inserted ${seedData.rule_configs.length} rule configs`);

  for (const log of seedData.audit_logs) {
    await query(
      `INSERT INTO audit_logs (action, entity_type, entity_id, operator_id, operator_name, detail, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [log.action, log.entity_type, log.entity_id, log.operator_id, log.operator_name, log.detail]
    );
  }
  console.log(`Inserted ${seedData.audit_logs.length} audit logs`);

  const totalRecords = Object.values(seedData).reduce((sum, arr) => sum + arr.length, 0);
  console.log(`\nSeed completed! Total ${totalRecords} records inserted.`);
  await pool.end();
}

seed().catch(console.error);
