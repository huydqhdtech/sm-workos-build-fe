import { IamApi } from "./iam.api";
import { createNotificationSocket } from "./notification.socket";
import { TaskApi } from "./task.api";

export class ApiAuto {
  public static readonly iam: IamApi = new IamApi();
  public static readonly task: TaskApi = new TaskApi();
  public static readonly notificationSocket = createNotificationSocket();
}