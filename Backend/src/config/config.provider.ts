import { Provider } from "@nestjs/common";
import configuration, { AppConfig } from "./configuration";

export const CONFIG_PROVIDER: Provider = {
  provide: "CONFIG",
  useFactory: (): AppConfig => {
    return configuration();
  },
};
