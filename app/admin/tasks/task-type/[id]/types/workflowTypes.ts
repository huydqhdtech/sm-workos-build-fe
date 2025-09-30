// Workflow-specific types for connection configuration

export interface WorkflowRule {
  id: string;
  name: string;
  type: WorkflowRuleType;
  config: any;
  active: boolean;
}

export interface WorkflowEvent {
  id: string;
  name: string;
  type: WorkflowEventType;
  config: any;
  active: boolean;
}

export type WorkflowRuleType = 
  | 'required_fields'         // Yêu cầu các field phải có giá trị
  | 'user_permission'         // Kiểm tra quyền người dùng
  | 'condition'              // Điều kiện logic
  | 'time_constraint'        // Ràng buộc thời gian
  | 'field_validation'       // Kiểm tra giá trị field
  | 'approval_required'      // Yêu cầu phê duyệt
  | 'assignee_check';        // Kiểm tra người được assign

export type WorkflowEventType = 
  | 'update_field'           // Cập nhật giá trị field
  | 'send_notification'      // Gửi thông báo
  | 'assign_user'           // Assign task cho user
  | 'create_subtask'        // Tạo subtask
  | 'trigger_webhook'       // Trigger webhook
  | 'update_status'         // Cập nhật status khác
  | 'log_activity'          // Ghi log hoạt động
  | 'send_email';           // Gửi email

// Connection configuration interface
export interface WorkflowConnection {
  id: string;
  from: string;
  to: string;
  name: string;
  fromPoint?: number;
  toPoint?: number;
  description?: string;
  rules: WorkflowRule[];
  events: WorkflowEvent[];
}

// Rule configuration options
export interface WorkflowRuleConfig {
  [key: string]: any;
}

// Event configuration options
export interface WorkflowEventConfig {
  [key: string]: any;
}