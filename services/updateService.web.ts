import { version as currentVersion } from "../package.json";
import { UPDATE_CONFIG } from "../constants/UpdateConfig";

interface VersionInfo {
  version: string;
  downloadUrl: string;
}

// Web builds can check version metadata, but cannot download or install APKs.
// Keep native file and installer modules out of the browser bundle.
class UpdateService {
  private static instance: UpdateService;

  static getInstance(): UpdateService {
    if (!UpdateService.instance) {
      UpdateService.instance = new UpdateService();
    }
    return UpdateService.instance;
  }

  async checkVersion(): Promise<VersionInfo> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(UPDATE_CONFIG.GITHUB_RAW_URL, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch version info`);
      }
      const remotePackage = await response.json();
      const remoteVersion = remotePackage.version;
      return {
        version: remoteVersion,
        downloadUrl: UPDATE_CONFIG.getDownloadUrl(remoteVersion),
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async downloadApk(): Promise<string> {
    throw new Error("Web 端不支持下载 APK，请在 Android 客户端中更新。");
  }

  async installApk(): Promise<void> {
    throw new Error("Web 端不支持安装 APK，请在 Android 客户端中更新。");
  }

  compareVersions(v1: string, v2: string): number {
    const parts1 = v1.split(".").map(Number);
    const parts2 = v2.split(".").map(Number);
    for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
      const part1 = parts1[i] || 0;
      const part2 = parts2[i] || 0;
      if (part1 > part2) return 1;
      if (part1 < part2) return -1;
    }
    return 0;
  }

  getCurrentVersion(): string {
    return currentVersion;
  }

  isUpdateAvailable(remoteVersion: string): boolean {
    return this.compareVersions(remoteVersion, currentVersion) > 0;
  }
}

export default UpdateService.getInstance();
