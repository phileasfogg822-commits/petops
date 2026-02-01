/**
 * Image and File Upload Utilities
 * Converts images and files to base64 for proper database storage
 */

/**
 * Convert a file URI to base64 string
 * @param uri - The file URI from image picker or document picker
 * @returns Promise<string> - Base64 encoded string
 */
export async function uriToBase64(uri: string): Promise<string> {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result); // Already includes data:image/...;base64, prefix
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };
      
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting URI to base64:', error);
    throw error;
  }
}

/**
 * Convert multiple file URIs to base64
 * @param uris - Array of file URIs
 * @returns Promise<string[]> - Array of base64 encoded strings
 */
export async function urisToBase64(uris: string[]): Promise<string[]> {
  try {
    return await Promise.all(uris.map(uri => uriToBase64(uri)));
  } catch (error) {
    console.error('Error converting multiple URIs:', error);
    throw error;
  }
}

/**
 * Get file type from base64 data URL
 * @param base64 - Base64 data URL string
 * @returns 'image' | 'document' | 'unknown'
 */
export function getFileTypeFromBase64(base64: string): 'image' | 'document' | 'unknown' {
  if (base64.includes('image/')) return 'image';
  if (base64.includes('application/pdf') || base64.includes('document')) return 'document';
  return 'unknown';
}

/**
 * Get MIME type from base64 data URL
 * @param base64 - Base64 data URL string
 * @returns MIME type string (e.g., 'image/jpeg')
 */
export function getMimeTypeFromBase64(base64: string): string {
  const match = base64.match(/data:([^;]+);base64/);
  return match ? match[1] : 'application/octet-stream';
}

/**
 * Extract size estimate of base64 string (approximate)
 * @param base64 - Base64 data URL string
 * @returns Size in bytes (approximate)
 */
export function getBase64Size(base64: string): number {
  // Remove the data URI prefix and calculate actual size
  const base64String = base64.split(',')[1] || base64;
  return Math.ceil((base64String.length * 3) / 4);
}
