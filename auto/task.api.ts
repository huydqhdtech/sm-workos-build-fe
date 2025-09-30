import { Configuration, CustomFieldApi, SystemStatusApi, TaskApi as AutoTaskApi, TaskAuditLogApi, TaskCommentApi, TaskCustomFieldApi, TaskTypeApi, WorkflowConnectApi, WorkflowStatusApi } from "./task-service";



const config = new Configuration({
  basePath: process.env.NEXT_PUBLIC_SERVER_TASK_BASE_PATH,
  accessToken: (): string => {
    const tokenUser = localStorage.getItem(process.env.NEXT_PUBLIC_AUTH_TOKEN_SAVE_KEY || "");
    if (!tokenUser || tokenUser === "") return "";
    return tokenUser;
  },
});

export class TaskApi {
  private config: Configuration = config;

  public readonly taskType = new TaskTypeApi(this.config)
  public readonly workflowStatus = new WorkflowStatusApi(this.config)
  public readonly workflowConnect = new WorkflowConnectApi(this.config)
  public readonly systemStatus = new SystemStatusApi(this.config)
  public readonly customField = new CustomFieldApi(this.config)
  public readonly task = new AutoTaskApi(this.config)
  public readonly taskCustomField = new TaskCustomFieldApi(this.config)
  public readonly taskComment = new TaskCommentApi(this.config)
  public readonly taskAuditLog = new TaskAuditLogApi(this.config)
}
