import { Platform } from "react-native";
import androidConfig from "./android.config";
import iosConfig from "./ios.config";

const config = Platform.select({
    android: androidConfig,
    ios: iosConfig
});

export default config;