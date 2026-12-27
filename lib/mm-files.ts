import { File, Paths } from "expo-file-system";
import * as LegacyFileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import JSZip from "jszip";

export type ZipEntry = { name: string; content?: string; data?: { base64: string } };
export type ExportFolderEntry = { name: string; content?: string; data?: { base64: string }; mimeType?: string };

/** Write one Markdown file into the app cache. */
export function writeMarkdown(name: string, content: string): string {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(content);
  return file.uri;
}

/** Create a real ZIP archive containing the manifest and every Markdown page. */
export async function writeZip(name: string, entries: ZipEntry[]): Promise<string> {
  const zip = new JSZip();
  for (const entry of entries) {
    if (entry.data !== undefined) zip.file(entry.name, entry.data.base64, { base64: true });
    else zip.file(entry.name, entry.content ?? "");
  }
  const base64 = await zip.generateAsync({
    type: "base64",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
  const uri = `${LegacyFileSystem.cacheDirectory}${name}`;
  await LegacyFileSystem.writeAsStringAsync(uri, base64, {
    encoding: LegacyFileSystem.EncodingType.Base64,
  });
  return uri;
}

/** Write a server-generated binary file from base64 into the app cache. */
export async function writeBase64File(name: string, base64: string): Promise<string> {
  const uri = `${LegacyFileSystem.cacheDirectory}${name}`;
  await LegacyFileSystem.writeAsStringAsync(uri, base64, {
    encoding: LegacyFileSystem.EncodingType.Base64,
  });
  return uri;
}

/** Open the system share sheet for a file or archive. */
export async function shareFile(
  uri: string,
  title: string,
  mimeType = "text/markdown",
): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing is not available on this device");
  }
  await Sharing.shareAsync(uri, {
    mimeType,
    dialogTitle: title,
    UTI:
      mimeType === "application/zip"
        ? "public.zip-archive"
        : mimeType === "application/vnd.openxmlformats-officedocument.presentationml.presentation"
          ? "org.openxmlformats.presentationml.presentation"
          : "net.daringfireball.markdown",
  });
}

/** Ask Android for a user-visible destination and create the MM Extract Export folder. */
export async function requestExportFolder(): Promise<string> {
  const permission = await LegacyFileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
  if (!permission.granted || !permission.directoryUri) throw new Error("Export folder permission was cancelled");
  const existing = await LegacyFileSystem.StorageAccessFramework.readDirectoryAsync(permission.directoryUri);
  const existingFolder = existing.find((uri) => decodeURIComponent(uri).endsWith("/MM Extract Export"));
  if (existingFolder) return existingFolder;
  return LegacyFileSystem.StorageAccessFramework.makeDirectoryAsync(permission.directoryUri, "MM Extract Export");
}

/** Persist reports or selected original files into the user-visible Android export folder. */
export async function writeExportFolder(entries: ExportFolderEntry[], folderUri: string): Promise<string> {
  for (const entry of entries) {
    const fileUri = await LegacyFileSystem.StorageAccessFramework.createFileAsync(
      folderUri,
      entry.name,
      entry.mimeType ?? "application/octet-stream",
    );
    if (entry.data) {
      await LegacyFileSystem.writeAsStringAsync(fileUri, entry.data.base64, {
        encoding: LegacyFileSystem.EncodingType.Base64,
      });
    } else {
      await LegacyFileSystem.writeAsStringAsync(fileUri, entry.content ?? "", {
        encoding: LegacyFileSystem.EncodingType.UTF8,
      });
    }
  }
  return folderUri;
}
