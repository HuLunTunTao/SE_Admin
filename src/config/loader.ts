import yaml from 'js-yaml';

interface AppConfig {
  api_base_url: string;
}

let configPromise: Promise<AppConfig> | null = null;
let cachedConfig: AppConfig | null = null;

const DEFAULT_CONFIG: AppConfig = {
  api_base_url: '/api/v1',
};

export async function loadConfig(): Promise<AppConfig> {
  if (cachedConfig) return cachedConfig;
  if (!configPromise) {
    configPromise = fetch('/config.yaml')
      .then(async (res) => {
        if (!res.ok) {
          console.warn('config.yaml 加载失败，使用默认配置');
          return DEFAULT_CONFIG;
        }
        const text = await res.text();
        try {
          const parsed = yaml.load(text) as Partial<AppConfig>;
          const merged: AppConfig = {
            ...DEFAULT_CONFIG,
            ...(parsed && typeof parsed === 'object' ? parsed : {}),
          };
          return merged;
        } catch (e) {
          console.warn('config.yaml 解析失败，使用默认配置', e);
          return DEFAULT_CONFIG;
        }
      })
      .catch(() => {
        console.warn('无法获取 config.yaml，使用默认配置');
        return DEFAULT_CONFIG;
      });
  }
  const config = await configPromise;
  cachedConfig = config;
  return config;
}

/** 同步获取已加载的配置（需先 await loadConfig()） */
export function getConfig(): AppConfig {
  return cachedConfig ?? DEFAULT_CONFIG;
}

/** 获取 API base URL，自动处理末尾斜杠 */
export function getApiBase(): string {
  const url = getConfig().api_base_url;
  return url.endsWith('/') ? url.slice(0, -1) : url;
}
