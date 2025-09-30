import { Configuration } from "./iam-service";
import { AuthApi } from "./iam-service/apis/auth-api";
import { DepartmentsApi } from "./iam-service/apis/departments-api";
import { ProductionsApi } from "./iam-service/apis/productions-api";
import { ProjectsApi } from "./iam-service/apis/projects-api";
import { RolesApi } from "./iam-service/apis/roles-api";
import { UsersApi } from "./iam-service/apis/users-api";


const config = new Configuration({
  basePath: process.env.NEXT_PUBLIC_SERVER_IAM_BASE_PATH,
  accessToken: (): string => {
    const tokenUser = localStorage.getItem(process.env.NEXT_PUBLIC_AUTH_TOKEN_SAVE_KEY || "");
    if (!tokenUser || tokenUser === "") return "";
    return tokenUser;
  },
});

export class IamApi {
  private config: Configuration = config;

  // Define your API methods here
  public readonly auth = new AuthApi(this.config);
  public readonly department = new DepartmentsApi(this.config);
  public readonly user = new UsersApi(this.config);
  public readonly role = new RolesApi(this.config);
  public readonly permission = new ProjectsApi(this.config);
  public readonly production = new ProductionsApi(this.config);
}
