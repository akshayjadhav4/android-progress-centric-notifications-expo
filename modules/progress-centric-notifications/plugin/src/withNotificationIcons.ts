/**
 * Icon processing for Android notification icons with DPI scaling.
 *
 * Inspired by expo-notifications icon handling approach:
 * @see https://github.com/expo/expo/blob/main/packages/expo-notifications/plugin/src/withNotificationsAndroid.ts
 * https://github.com/expo/expo/tree/main/packages/%40expo/image-utils
 */

import { ConfigPlugin, withDangerousMod } from "@expo/config-plugins";
import { generateImageAsync } from "@expo/image-utils";
import fs from "node:fs";
import path from "node:path";
import type { DpiMap, IconSizeConfig, PluginConfig } from "./types";

/**
 * Android res path relative to project root
 */
const ANDROID_RES_PATH = "android/app/src/main/res";

/**
 * DPI values for Android drawable folders
 * Based on Android's density buckets
 */
const DPI_VALUES: DpiMap = {
  mdpi: { folder: "drawable-mdpi", scale: 1 },
  hdpi: { folder: "drawable-hdpi", scale: 1.5 },
  xhdpi: { folder: "drawable-xhdpi", scale: 2 },
  xxhdpi: { folder: "drawable-xxhdpi", scale: 3 },
  xxxhdpi: { folder: "drawable-xxxhdpi", scale: 4 },
};

/**
 * Icon size configurations for different icon types
 */
// Android ProgressStyle icon sizes (dp)
// Source images should have NO padding - content must fill entire image
// Official Android docs: start/end = 20dp, tracker = 40x20dp (2:1 ratio)
const ICON_SIZES: Record<string, IconSizeConfig> = {
  small: { baseSize: 24, description: "Small notification icons (status bar)" },
  large: { baseSize: 64, description: "Large notification icons" },
  tracker: { baseSize: 40, description: "Tracker icons (moving indicator)" },
  start: { baseSize: 36, description: "Start/origin icons" },
  end: { baseSize: 36, description: "End/destination icons" },
};

/**
 * Get all PNG files from a directory
 */
async function getPngFiles(folderPath: string): Promise<string[]> {
  if (!fs.existsSync(folderPath)) {
    return [];
  }

  const files = await fs.promises.readdir(folderPath);
  return files.filter((file) => file.toLowerCase().endsWith(".png"));
}

/**
 * Validate that a name is a valid Android resource name.
 * Android resource names must:
 * - Contain only lowercase a-z, 0-9, or underscore
 * - Start with a lowercase letter
 *
 * Throws an error if invalid - does NOT auto-fix.
 */
function validateResourceName(name: string): string {
  if (!name) {
    throw new Error(
      `[progress-centric-notifications] Icon filename cannot be empty`,
    );
  }

  if (!/^[a-z]/.test(name)) {
    throw new Error(
      `[progress-centric-notifications] Invalid icon filename "${name}": must start with a lowercase letter (a-z)`,
    );
  }

  if (!/^[a-z][a-z0-9_]*$/.test(name)) {
    throw new Error(
      `[progress-centric-notifications] Invalid icon filename "${name}": can only contain lowercase a-z, 0-9, and underscore`,
    );
  }

  return name;
}

/**
 * Get the icon name from filename (without extension)
 * Validates that the name is valid for Android resources
 */
function getIconName(filename: string): string {
  const baseName = path.basename(filename, path.extname(filename));
  return validateResourceName(baseName);
}

/**
 * Write a single icon to all drawable DPI folders
 */
async function writeIconToDrawables(
  iconPath: string,
  projectRoot: string,
  iconName: string,
  baseSize: number,
): Promise<void> {
  await Promise.all(
    Object.values(DPI_VALUES).map(async ({ folder, scale }) => {
      const dpiFolderPath = path.resolve(projectRoot, ANDROID_RES_PATH, folder);

      // Create the folder if it doesn't exist
      await fs.promises.mkdir(dpiFolderPath, { recursive: true });

      const iconSize = Math.round(baseSize * scale);

      // Generate resized image using expo's image utils
      const { source } = await generateImageAsync(
        { projectRoot, cacheType: "progress-centric-notification-icons" },
        {
          src: iconPath,
          width: iconSize,
          height: iconSize,
          resizeMode: "cover",
          backgroundColor: "transparent",
        },
      );

      const outputPath = path.resolve(dpiFolderPath, `${iconName}.png`);
      await fs.promises.writeFile(outputPath, source);

      console.log(`  [${folder}] ${iconName}.png (${iconSize}x${iconSize})`);
    }),
  );
}

/**
 * Process all icons from a folder with the given base size
 */
async function processIconFolder(
  folderPath: string | undefined,
  projectRoot: string,
  iconType: string,
  required: boolean = false,
): Promise<number> {
  if (!folderPath) {
    if (required) {
      throw new Error(
        `[progress-centric-notifications] ${iconType} icons folder is required but not provided`,
      );
    }
    return 0;
  }

  const absoluteFolderPath = path.resolve(projectRoot, folderPath);

  if (!fs.existsSync(absoluteFolderPath)) {
    if (required) {
      throw new Error(
        `[progress-centric-notifications] ${iconType} icons folder not found: ${absoluteFolderPath}`,
      );
    }
    console.log(
      `[progress-centric-notifications] Skipping ${iconType} icons - folder not found: ${folderPath}`,
    );
    return 0;
  }

  const pngFiles = await getPngFiles(absoluteFolderPath);

  if (pngFiles.length === 0) {
    if (required) {
      throw new Error(
        `[progress-centric-notifications] No PNG files found in ${iconType} icons folder: ${absoluteFolderPath}`,
      );
    }
    console.log(
      `[progress-centric-notifications] Skipping ${iconType} icons - no PNG files found`,
    );
    return 0;
  }

  const sizeConfig = ICON_SIZES[iconType];
  console.log(
    `\n[progress-centric-notifications] Processing ${pngFiles.length} ${iconType} icon(s) (${sizeConfig.baseSize}dp base):`,
  );

  for (const filename of pngFiles) {
    const iconPath = path.join(absoluteFolderPath, filename);
    const iconName = getIconName(filename);

    console.log(`\n  Processing: ${filename}`);
    await writeIconToDrawables(
      iconPath,
      projectRoot,
      iconName,
      sizeConfig.baseSize,
    );
  }

  return pngFiles.length;
}

/**
 * Main plugin function that processes all icon folders
 */
export const withNotificationIcons: ConfigPlugin<PluginConfig> = (
  config,
  pluginConfig,
) => {
  return withDangerousMod(config, [
    "android",
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;

      console.log("\n========================================");
      console.log(
        "[progress-centric-notifications] Processing notification icons...",
      );
      console.log("========================================");

      let totalIcons = 0;

      // Process small icons (REQUIRED)
      totalIcons += await processIconFolder(
        pluginConfig.smallIcons,
        projectRoot,
        "small",
        true, // required
      );

      // Process optional icon folders
      totalIcons += await processIconFolder(
        pluginConfig.largeIcons,
        projectRoot,
        "large",
        false,
      );

      totalIcons += await processIconFolder(
        pluginConfig.trackerIcons,
        projectRoot,
        "tracker",
        false,
      );

      totalIcons += await processIconFolder(
        pluginConfig.startIcons,
        projectRoot,
        "start",
        false,
      );

      totalIcons += await processIconFolder(
        pluginConfig.endIcons,
        projectRoot,
        "end",
        false,
      );

      console.log("\n========================================");
      console.log(
        `[progress-centric-notifications] Completed! Processed ${totalIcons} icon(s)`,
      );
      console.log("========================================\n");

      return config;
    },
  ]);
};
