/**
 * Hostinger Shared Storage Upload Client
 * Uploads files to your Hostinger server's upload.php script via secure HTTP POST.
 */

export interface UploadResult {
  success: boolean
  url?: string
  filename?: string
  error?: string
}

export async function uploadToHostinger(
  file: File | Blob,
  fileName: string,
  folder: "faculty" | "startups" | "brochures" | "projects" | "general" = "general"
): Promise<UploadResult> {
  const uploadUrl = process.env.HOSTINGER_UPLOAD_URL
  const secretKey = process.env.HOSTINGER_UPLOAD_KEY

  if (!uploadUrl || !secretKey) {
    return {
      success: false,
      error: "Hostinger upload credentials not configured in environment variables.",
    }
  }

  try {
    const formData = new FormData()
    formData.append("file", file, fileName)
    formData.append("folder", folder)

    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "X-API-KEY": secretKey,
      },
      body: formData,
    })

    const data = await response.json()

    if (!response.ok || !data.success) {
      return {
        success: false,
        error: data.error || `Upload failed with status code ${response.status}`,
      }
    }

    return {
      success: true,
      url: data.url,
      filename: data.filename,
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Network error during upload"
    return {
      success: false,
      error: message,
    }
  }
}
