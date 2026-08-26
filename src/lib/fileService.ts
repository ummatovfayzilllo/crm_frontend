export interface UploadResponse {
  fileName: string;
  message?: string;
  originalName?: string;
  size?: number;
  mimeType?: string;
}

export const FILE_SERVICE_BASE_URL =
  process.env.NEXT_PUBLIC_FILE_SERVICE_URL || "http://localhost:3001";

/**
 * Uploads a file to the Telegram DB Sync File Service.
 * @param file The File object to upload
 * @returns The generated fileName string on the server
 */
export async function uploadFile(file: File): Promise<string> {
  if (!file) {
    throw new Error("No file provided for upload");
  }

  const formData = new FormData();
  formData.append("file", file, file.name);

  const res = await fetch(`${FILE_SERVICE_BASE_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const errorMessage =
      errorData.message ||
      `Fayl yuklashda xatolik yuz berdi (HTTP ${res.status})`;
    throw new Error(errorMessage);
  }

  const data: UploadResponse = await res.json();
  if (!data || !data.fileName) {
    throw new Error("Fayl serveri noto'g'ri javob qaytardi: fileName topilmadi");
  }

  return data.fileName;
}

/**
 * Deletes a file from the Telegram DB Sync File Service (Garbage Collection / Rollback).
 * @param fileName The fileName to delete
 * @returns Promise<boolean> true if successfully deleted, false otherwise
 */
export async function deleteFile(fileName?: string | null): Promise<boolean> {
  if (!fileName) {
    return false;
  }

  try {
    // Agar to'liq URL kelgan bo'lsa, faqat fileName qismini ajratib olamiz
    const cleanFileName = fileName.includes("/")
      ? fileName.split("/").pop() || fileName
      : fileName;

    const res = await fetch(
      `${FILE_SERVICE_BASE_URL}/api/delete/${encodeURIComponent(cleanFileName)}`,
      {
        method: "DELETE",
      }
    );

    return res.ok;
  } catch (error) {
    console.error(`Faylni o'chirishda xatolik (${fileName}):`, error);
    return false;
  }
}

/**
 * Returns the full image URL from the File Service, or returns external / blob URLs as-is.
 * @param fileName The fileName or existing URL
 * @param fallback Optional fallback URL if fileName is empty
 * @returns Clean full image URL string
 */
export function getImageUrl(
  fileName?: string | null,
  fallback: string = ""
): string {
  if (!fileName || typeof fileName !== "string" || fileName.trim() === "") {
    return fallback;
  }

  const trimmed = fileName.trim();

  // Agar allaqachon to'liq http(s), blob yoki data URL bo'lsa
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  // Agar eski legacy CRM porti bilan kelgan bo'lsa (masalan 15976)
  if (trimmed.includes(":15976/")) {
    const extracted = trimmed.split(":15976/").pop();
    if (extracted) {
      return `${FILE_SERVICE_BASE_URL}/api/image/${extracted}`;
    }
  }

  // Boshidagi slasjlarni tozalash
  const cleanFileName = trimmed.startsWith("/") ? trimmed.slice(1) : trimmed;

  if (cleanFileName.startsWith("api/image/")) {
    return `${FILE_SERVICE_BASE_URL}/${cleanFileName}`;
  }

  return `${FILE_SERVICE_BASE_URL}/api/image/${cleanFileName}`;
}

export const fileService = {
  uploadFile,
  deleteFile,
  getImageUrl,
  BASE_URL: FILE_SERVICE_BASE_URL,
};

export default fileService;
